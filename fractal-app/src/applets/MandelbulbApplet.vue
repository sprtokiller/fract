<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import AppletFrame from '../components/AppletFrame.vue';
import ControlPanel from '../components/ControlPanel.vue';

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const hasWebGL = ref(true);

const ctrl = reactive({
  power: 8.0,
  iterations: 14,
  colourIntensity: 1.0,
  brightness: 1.8,
  autoRotate: true,
  renderScale: 0.75,
  superSample: true,
});

const PRESETS = [
  { label: 'Classic bulb', power: 8, iterations: 12 },
  { label: 'Soft bulb', power: 4, iterations: 10 },
  { label: 'Sharp crystal', power: 10, iterations: 14 },
  { label: 'Organic coral', power: 6.5, iterations: 10 },
];

const VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 uResolution;
uniform vec3 uCameraPos;
uniform mat4 uCameraMatrix;
uniform float uPower;
uniform float uIterations;
uniform float uColourIntensity;
uniform float uBrightness;
uniform float uTime;
uniform float uSuperSample;

#define MAX_STEPS 140
#define MAX_DIST 10.0
#define SURF_EPS 0.0005

float mandelbulbDE(vec3 pos) {
  vec3 z = pos;
  float dr = 1.0;
  float r = 0.0;
  float power = uPower;
  for (int i = 0; i < 32; i++) {
    if (float(i) >= uIterations) break;
    r = length(z);
    if (r > 2.0) break;
    float theta = acos(clamp(z.z / r, -1.0, 1.0));
    float phi = atan(z.y, z.x);
    dr = pow(r, power - 1.0) * power * dr + 1.0;
    float zr = pow(r, power);
    theta = theta * power;
    phi = phi * power;
    z = zr * vec3(sin(theta) * cos(phi), sin(theta) * sin(phi), cos(theta));
    z += pos;
  }
  return 0.5 * log(r) * r / dr;
}

float scene(vec3 p) {
  return mandelbulbDE(p);
}

vec3 calcNormal(vec3 p) {
  float e = 0.0004;
  return normalize(vec3(
    scene(p + vec3(e,0,0)) - scene(p - vec3(e,0,0)),
    scene(p + vec3(0,e,0)) - scene(p - vec3(0,e,0)),
    scene(p + vec3(0,0,e)) - scene(p - vec3(0,0,e))
  ));
}

vec3 renderPixel(vec2 fragCoord) {
  vec2 uv = (fragCoord - uResolution * 0.5) / uResolution.y;
  vec3 rd = normalize(mat3(uCameraMatrix) * vec3(uv, -1.5));
  vec3 ro = uCameraPos;

  float t = 0.0;
  int hitStep = MAX_STEPS;

  for (int i = 0; i < MAX_STEPS; i++) {
    vec3 p = ro + rd * t;
    float d = scene(p);
    if (d < SURF_EPS) {
      hitStep = i;
      break;
    }
    t += max(d * 0.85, SURF_EPS * 0.5);
    if (t > MAX_DIST) break;
  }

  if (t < MAX_DIST && hitStep < MAX_STEPS) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);

    vec3 lightDir1 = normalize(vec3(1.0, 1.5, 1.0));
    vec3 lightDir2 = normalize(vec3(-1.0, -0.5, -0.5));

    float diff1 = max(dot(n, lightDir1), 0.0);
    float diff2 = max(dot(n, lightDir2), 0.0) * 0.3;
    float rim = pow(1.0 - max(dot(-rd, n), 0.0), 3.0) * 0.5;

    float ao = 1.0 - float(hitStep) / float(MAX_STEPS);
    ao = pow(ao, 0.5);

    vec3 baseCol = mix(vec3(0.04, 0.12, 0.28), vec3(0.06, 0.35, 0.25), diff1 * uColourIntensity);
    vec3 rimCol = vec3(0.1, 0.7, 0.9);
    vec3 specCol = vec3(0.8, 0.95, 1.0);

    float spec = pow(max(dot(reflect(-lightDir1, n), -rd), 0.0), 32.0);

    vec3 col = baseCol * (diff1 + diff2 + 0.15) + rimCol * rim + specCol * spec * 0.4;
    col *= ao;
    col = mix(col, vec3(0.02, 0.08, 0.2), clamp(t * 0.15, 0.0, 0.6));
    return col * uBrightness;
  } else {
    float d = length(uv);
    return mix(vec3(0.02, 0.09, 0.22), vec3(0.04, 0.16, 0.38), 1.0 - d * 0.6);
  }
}

void main() {
  vec3 col;
  if (uSuperSample > 0.5) {
    col  = renderPixel(gl_FragCoord.xy + vec2(-0.25,  0.25));
    col += renderPixel(gl_FragCoord.xy + vec2( 0.25,  0.25));
    col += renderPixel(gl_FragCoord.xy + vec2(-0.25, -0.25));
    col += renderPixel(gl_FragCoord.xy + vec2( 0.25, -0.25));
    col *= 0.25;
  } else {
    col = renderPixel(gl_FragCoord.xy);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let mesh: THREE.Mesh;
let material: THREE.ShaderMaterial;
let animId = 0;

function checkWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch { return false; }
}

function initThree() {
  const container = containerRef.value;
  if (!container) return;

  const w = container.clientWidth;
  const h = container.clientHeight;
  const rw = Math.round(w * ctrl.renderScale);
  const rh = Math.round(h * ctrl.renderScale);

  renderer = new THREE.WebGLRenderer({ canvas: canvasRef.value!, antialias: false });
  renderer.setSize(rw, rh);
  renderer.domElement.style.width = w + 'px';
  renderer.domElement.style.height = h + 'px';

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, w / h, 0.01, 100);
  camera.position.set(0, 0, 3.5);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = ctrl.autoRotate;
  controls.autoRotateSpeed = 0.8;

  material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uResolution: { value: new THREE.Vector2(rw, rh) },
      uCameraPos: { value: camera.position.clone() },
      uCameraMatrix: { value: camera.matrixWorld.clone() },
      uPower: { value: ctrl.power },
      uIterations: { value: ctrl.iterations },
      uColourIntensity: { value: ctrl.colourIntensity },
      uBrightness: { value: ctrl.brightness },
      uSuperSample: { value: ctrl.superSample ? 1.0 : 0.0 },
      uTime: { value: 0 },
    },
  });

  const geo = new THREE.PlaneGeometry(2, 2);
  mesh = new THREE.Mesh(geo, material);
  camera.add(mesh);
  mesh.position.set(0, 0, -1.5);
  scene.add(camera);
}

function animate() {
  animId = requestAnimationFrame(animate);
  controls.update();
  camera.updateMatrixWorld();

  material.uniforms.uCameraPos.value.copy(camera.position);
  material.uniforms.uCameraMatrix.value.copy(camera.matrixWorld);
  material.uniforms.uPower.value = ctrl.power;
  material.uniforms.uIterations.value = ctrl.iterations;
  material.uniforms.uColourIntensity.value = ctrl.colourIntensity;
  material.uniforms.uBrightness.value = ctrl.brightness;
  material.uniforms.uSuperSample.value = ctrl.superSample ? 1.0 : 0.0;
  material.uniforms.uTime.value += 0.016;
  controls.autoRotate = ctrl.autoRotate;

  renderer.render(scene, camera);
}

function resetCamera() {
  camera.position.set(0, 0, 3.5);
  controls.target.set(0, 0, 0);
  controls.update();
}

function applyPreset(p: { power: number; iterations: number }) {
  ctrl.power = p.power;
  ctrl.iterations = p.iterations;
}

function onResize() {
  const container = containerRef.value;
  if (!container || !renderer) return;
  const w = container.clientWidth, h = container.clientHeight;
  const rw = Math.round(w * ctrl.renderScale);
  const rh = Math.round(h * ctrl.renderScale);
  renderer.setSize(rw, rh);
  renderer.domElement.style.width = w + 'px';
  renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  material.uniforms.uResolution.value.set(rw, rh);
}

watch(() => ctrl.renderScale, onResize);

let ro: ResizeObserver | null = null;

onMounted(() => {
  if (!checkWebGL()) { hasWebGL.value = false; return; }
  initThree();
  animate();
  ro = new ResizeObserver(onResize);
  if (containerRef.value) ro.observe(containerRef.value);
});

onUnmounted(() => {
  cancelAnimationFrame(animId);
  controls?.dispose();
  renderer?.dispose();
  ro?.disconnect();
});
</script>

<template>
  <AppletFrame
    title="Mandelbulb 3D Explorer"
    subtitle="Raymarched fractal in 3D space – every pixel is the result of tracing a ray towards the surface."
  >
    <template #visual>
      <div ref="containerRef" class="canvas-container">
        <canvas v-if="hasWebGL" ref="canvasRef" aria-label="3D visualisation of the Mandelbulb using raymarching" />
        <div v-else class="webgl-fallback">
          <p>This applet requires WebGL. To view the 3D Mandelbulb, open the application in a modern browser with graphics acceleration support.</p>
        </div>
      </div>
    </template>

    <template #controls>
      <ControlPanel>
        <div class="ctrl-group">
          <label class="ctrl-label">Power N <strong>{{ ctrl.power.toFixed(1) }}</strong></label>
          <input type="range" min="2" max="12" step="0.1" v-model.number="ctrl.power" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Iterations <strong>{{ ctrl.iterations }}</strong></label>
          <input type="range" min="4" max="28" step="1" v-model.number="ctrl.iterations" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Colour intensity <strong>{{ ctrl.colourIntensity.toFixed(2) }}</strong></label>
          <input type="range" min="0.1" max="2.0" step="0.05" v-model.number="ctrl.colourIntensity" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Brightness <strong>{{ ctrl.brightness.toFixed(2) }}</strong></label>
          <input type="range" min="0.5" max="4.0" step="0.05" v-model.number="ctrl.brightness" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Render scale <strong>{{ ctrl.renderScale }}</strong></label>
          <input type="range" min="0.5" max="1.0" step="0.25" v-model.number="ctrl.renderScale" />
        </div>

        <div class="ctrl-row">
          <label class="toggle-label">
            <input type="checkbox" v-model="ctrl.autoRotate" />
            Auto-rotate
          </label>
        </div>

        <div class="ctrl-row">
          <label class="toggle-label">
            <input type="checkbox" v-model="ctrl.superSample" />
            Anti-aliasing 4×
          </label>
        </div>

        <button class="btn-secondary full" @click="resetCamera()">↺ Reset camera</button>

        <div class="presets">
          <p class="presets-label">Presets:</p>
          <button v-for="p in PRESETS" :key="p.label" class="btn-preset" @click="applyPreset(p)">
            {{ p.label }}
          </button>
        </div>
      </ControlPanel>
    </template>

    <template #info>
      <p>Here we no longer render an ordinary mesh. For each pixel, a ray is computed that searches for where the fractal surface might be. The result is a 3D object defined by a rule, not a polygon mesh.</p>
      <p style="margin-top:0.4rem"><strong>What to watch:</strong> Changing Power alters the shape of the object. Higher iterations add detail.</p>
    </template>
  </AppletFrame>
</template>

<style scoped>
.canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: #042b50;
}
canvas {
  display: block;
}

.webgl-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
  color: #dcecf7;
  text-align: center;
  font-size: 0.9rem;
  line-height: 1.6;
}

.ctrl-group { display: flex; flex-direction: column; gap: 4px; }
.ctrl-label { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--color-muted); }
.ctrl-label strong { color: var(--color-blue-800); }

.ctrl-row { display: flex; align-items: center; gap: 6px; }
.toggle-label { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--color-ink); cursor: pointer; }

.presets { display: flex; flex-direction: column; gap: 4px; }
.presets-label { font-size: 0.72rem; color: var(--color-muted); }

.btn-preset {
  background: var(--color-panel-soft);
  border: 1px solid var(--color-blue-100);
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 0.72rem;
  color: var(--color-blue-800);
  text-align: left;
}
.btn-preset:hover { background: var(--color-blue-100); }

.btn-secondary {
  background: var(--color-panel-soft);
  border: 1px solid var(--color-blue-100);
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 0.72rem;
  color: var(--color-blue-800);
}
.btn-secondary.full { width: 100%; }
.btn-secondary:hover { background: var(--color-blue-100); }
</style>
