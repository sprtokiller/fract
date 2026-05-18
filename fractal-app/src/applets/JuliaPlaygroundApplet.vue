<script setup lang="ts">
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue';
import AppletFrame from '../components/AppletFrame.vue';
import ControlPanel from '../components/ControlPanel.vue';
import { type ColourMapName, getColour } from '../utils/colourMaps';
import { mapRange } from '../utils/math';

const mContainerRef = ref<HTMLDivElement | null>(null);
const mCanvasRef = ref<HTMLCanvasElement | null>(null);
const jContainerRef = ref<HTMLDivElement | null>(null);
const jCanvasRef = ref<HTMLCanvasElement | null>(null);

const ctrl = reactive({
  c: { re: -0.7, im: 0.27 },
  maxIter: 200,
  colourMap: 'spectrum' as ColourMapName,
  locked: false,
  mDirty: true,
  jDirty: true,
});

const PRESETS = [
  { label: 'Dendritic', re: -0.8, im: 0.156 },
  { label: 'Spiral', re: 0.285, im: 0.01 },
  { label: 'Branching', re: -0.4, im: 0.6 },
  { label: 'Detailed spirals', re: -0.70176, im: -0.3842 },
  { label: 'Rich boundary', re: -0.835, im: -0.2321 },
];

const COLOUR_MAPS: { value: ColourMapName; label: string }[] = [
  { value: 'spectrum', label: 'Spectrum' },
  { value: 'blueDepth', label: 'Blue depth' },
  { value: 'greenEscape', label: 'Green escape' },
  { value: 'mono', label: 'Monochrome' },
];

function ensureCanvas(container: HTMLDivElement | null, canvas: HTMLCanvasElement | null): boolean {
  if (!container || !canvas) return false;
  const dpr = window.devicePixelRatio || 1;
  const w = container.clientWidth, h = container.clientHeight;
  if (!w || !h) return false;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw; canvas.height = ph;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    return true;
  }
  return false;
}

function mandelbrotIter(cr: number, ci: number, maxIter: number) {
  let zr = 0, zi = 0, iter = 0;
  while (zr * zr + zi * zi <= 4 && iter < maxIter) {
    const zrn = zr * zr - zi * zi + cr;
    zi = 2 * zr * zi + ci;
    zr = zrn;
    iter++;
  }
  return { iter, zr, zi };
}

function juliaIter(zr0: number, zi0: number, cr: number, ci: number, maxIter: number) {
  let zr = zr0, zi = zi0, iter = 0;
  while (zr * zr + zi * zi <= 4 && iter < maxIter) {
    const zrn = zr * zr - zi * zi + cr;
    zi = 2 * zr * zi + ci;
    zr = zrn;
    iter++;
  }
  return { iter, zr, zi };
}

function renderMandelbrot() {
  const resize = ensureCanvas(mContainerRef.value, mCanvasRef.value);
  if (resize) ctrl.mDirty = true;
  if (!ctrl.mDirty) return;
  const canvas = mCanvasRef.value!;
  const cw = canvas.width, ch = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const imgData = new ImageData(cw, ch);
  const data = imgData.data;
  const maxIter = ctrl.maxIter;
  const xMin = -2.5, xMax = 1.0;
  const mYHalf = ((xMax - xMin) / 2) * (ch / cw);
  const yMin = -mYHalf, yMax = mYHalf;

  for (let py = 0; py < ch; py++) {
    const ci = mapRange(py, 0, ch, yMax, yMin);
    for (let px = 0; px < cw; px++) {
      const cr = mapRange(px, 0, cw, xMin, xMax);
      const { iter, zr, zi } = mandelbrotIter(cr, ci, maxIter);
      const idx = (py * cw + px) * 4;
      if (iter === maxIter) {
        data[idx] = 4; data[idx + 1] = 31; data[idx + 2] = 58; data[idx + 3] = 255;
      } else {
        const smooth = iter + 1 - Math.log(Math.log(Math.sqrt(zr * zr + zi * zi))) / Math.LN2;
        const t = Math.max(0, Math.min(1, smooth / maxIter));
        const col = getColour('blueDepth', t * 0.7);
        data[idx] = col.r; data[idx + 1] = col.g; data[idx + 2] = col.b; data[idx + 3] = 200;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const dpr = window.devicePixelRatio || 1;
  const cx = mapRange(ctrl.c.re, xMin, xMax, 0, cw);
  const cy = mapRange(ctrl.c.im, yMin, yMax, ch, 0);

  ctx.beginPath();
  ctx.arc(cx, cy, 8 * dpr, 0, Math.PI * 2);
  ctx.fillStyle = '#2b7d3f';
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5 * dpr;
  ctx.stroke();

  ctx.fillStyle = '#2b7d3f';
  ctx.font = `${9 * dpr}px monospace`;
  ctx.textAlign = 'left';
  const label = `c = ${ctrl.c.re.toFixed(3)} + ${ctrl.c.im.toFixed(3)}i`;
  ctx.fillText(label, cx + 10 * dpr, cy - 6 * dpr);

  if (ctrl.locked) {
    ctx.fillStyle = 'rgba(43,125,63,0.9)';
    ctx.font = `bold ${8 * dpr}px sans-serif`;
    ctx.fillText('🔒', cx + 10 * dpr, cy + 8 * dpr);
  }

  ctrl.mDirty = false;
}

function renderJulia() {
  const resize = ensureCanvas(jContainerRef.value, jCanvasRef.value);
  if (resize) ctrl.jDirty = true;
  if (!ctrl.jDirty) return;
  const canvas = jCanvasRef.value!;
  const cw = canvas.width, ch = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const imgData = new ImageData(cw, ch);
  const data = imgData.data;
  const maxIter = ctrl.maxIter;
  const { re: cr, im: ci } = ctrl.c;
  const xMin = -2.0, xMax = 2.0;
  const jYHalf = ((xMax - xMin) / 2) * (ch / cw);
  const yMin = -jYHalf, yMax = jYHalf;

  for (let py = 0; py < ch; py++) {
    const zi0 = mapRange(py, 0, ch, yMax, yMin);
    for (let px = 0; px < cw; px++) {
      const zr0 = mapRange(px, 0, cw, xMin, xMax);
      const { iter, zr, zi } = juliaIter(zr0, zi0, cr, ci, maxIter);
      const idx = (py * cw + px) * 4;
      if (iter === maxIter) {
        data[idx] = 4; data[idx + 1] = 31; data[idx + 2] = 58; data[idx + 3] = 255;
      } else {
        const smooth = iter + 1 - Math.log(Math.log(Math.sqrt(zr * zr + zi * zi))) / Math.LN2;
        const t = Math.max(0, Math.min(1, smooth / maxIter));
        const col = getColour(ctrl.colourMap, t);
        data[idx] = col.r; data[idx + 1] = col.g; data[idx + 2] = col.b; data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  ctrl.jDirty = false;
}

let rafId = 0;
function loop() {
  renderMandelbrot();
  renderJulia();
  rafId = requestAnimationFrame(loop);
}

function onMandelbrotMove(e: MouseEvent) {
  if (ctrl.locked) return;
  const canvas = mCanvasRef.value!;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  const fy = (e.clientY - rect.top) / rect.height;
  const xMin = -2.5, xMax = 1.0;
  const mYHalf = ((xMax - xMin) / 2) * (rect.height / rect.width);
  ctrl.c.re = mapRange(fx, 0, 1, xMin, xMax);
  ctrl.c.im = mapRange(fy, 0, 1, mYHalf, -mYHalf);
  ctrl.mDirty = true;
  ctrl.jDirty = true;
}

function onMandelbrotClick(e: MouseEvent) {
  const canvas = mCanvasRef.value!;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  const fy = (e.clientY - rect.top) / rect.height;
  const xMin = -2.5, xMax = 1.0;
  const mYHalf = ((xMax - xMin) / 2) * (rect.height / rect.width);
  ctrl.c.re = mapRange(fx, 0, 1, xMin, xMax);
  ctrl.c.im = mapRange(fy, 0, 1, mYHalf, -mYHalf);
  ctrl.locked = true;
  ctrl.mDirty = true;
  ctrl.jDirty = true;
}

watch(() => [ctrl.maxIter, ctrl.colourMap], () => {
  ctrl.mDirty = true; ctrl.jDirty = true;
});

let ro: ResizeObserver | null = null;

onMounted(() => {
  const mc = mCanvasRef.value;
  if (mc) {
    mc.addEventListener('mousemove', onMandelbrotMove);
    mc.addEventListener('click', onMandelbrotClick);
  }
  ro = new ResizeObserver(() => { ctrl.mDirty = true; ctrl.jDirty = true; });
  if (mContainerRef.value) ro.observe(mContainerRef.value);
  if (jContainerRef.value) ro.observe(jContainerRef.value);
  rafId = requestAnimationFrame(loop);
});

onUnmounted(() => { cancelAnimationFrame(rafId); ro?.disconnect(); });
</script>

<template>
  <AppletFrame
    title="Mandelbrot + Julia Playground"
    subtitle="Moving over the Mandelbrot map updates the Julia set in real time."
  >
    <template #visual>
      <div class="dual-canvas">
        <div class="canvas-panel">
          <div class="canvas-label">Mandelbrot map</div>
          <div ref="mContainerRef" class="canvas-container">
            <canvas ref="mCanvasRef" aria-label="Mandelbrot set with selected c" />
          </div>
        </div>
        <div class="canvas-divider" />
        <div class="canvas-panel">
          <div class="canvas-label">Julia world <span class="c-badge">c = {{ ctrl.c.re.toFixed(3) }} + {{ ctrl.c.im.toFixed(3) }}i</span></div>
          <div ref="jContainerRef" class="canvas-container">
            <canvas ref="jCanvasRef" aria-label="Julia set for the selected parameter c" />
          </div>
        </div>
      </div>
    </template>

    <template #controls>
      <ControlPanel>
        <div class="lock-row">
          <span class="lock-status" :class="{ locked: ctrl.locked }">
            {{ ctrl.locked ? '🔒 Locked' : '🖱 Live preview' }}
          </span>
          <button v-if="ctrl.locked" class="btn-secondary" @click="ctrl.locked = false">Unlock</button>
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Max. iterations <strong>{{ ctrl.maxIter }}</strong></label>
          <input type="range" min="50" max="600" step="25" v-model.number="ctrl.maxIter" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Colour map</label>
          <select v-model="ctrl.colourMap" class="select">
            <option v-for="m in COLOUR_MAPS" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </div>

        <div class="presets">
          <p class="presets-label">Presets for c:</p>
          <button
            v-for="p in PRESETS"
            :key="p.label"
            class="btn-preset"
            :class="{ active: Math.abs(ctrl.c.re - p.re) < 0.001 && Math.abs(ctrl.c.im - p.im) < 0.001 }"
            @click="() => { ctrl.c.re = p.re; ctrl.c.im = p.im; ctrl.locked = true; ctrl.mDirty = true; ctrl.jDirty = true; }"
          >{{ p.label }}</button>
        </div>
      </ControlPanel>
    </template>

    <template #info>
      <p>The left panel is not just an image. It is a map of parameters. Every point on the left determines the rule that creates an entire fractal world on the right.</p>
      <p style="margin-top:0.4rem"><strong>What to watch:</strong> How dramatically the Julia set changes with a small shift in c. Points near the boundary of the Mandelbrot set produce the richest structures.</p>
    </template>
  </AppletFrame>
</template>

<style scoped>
.dual-canvas {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 1fr 2px 1fr;
}

@media (max-width: 900px) {
  .dual-canvas {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr 2px 1fr;
    height: auto;
    min-height: 400px;
  }
}

.canvas-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-label {
  background: rgba(4,43,80,0.85);
  color: #dcecf7;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.c-badge {
  font-weight: 400;
  font-family: monospace;
  font-size: 0.68rem;
  color: #2b7d3f;
}

.canvas-container { flex: 1; position: relative; cursor: crosshair; }
canvas { display: block; width: 100%; height: 100%; }

.canvas-divider { background: var(--color-blue-100); }

.lock-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.lock-status {
  font-size: 0.78rem;
  color: var(--color-muted);
  font-weight: 600;
}
.lock-status.locked { color: var(--color-green-800); }

.ctrl-group { display: flex; flex-direction: column; gap: 4px; }
.ctrl-label { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--color-muted); }
.ctrl-label strong { color: var(--color-blue-800); }

.select {
  width: 100%;
  padding: 4px 6px;
  border: 1px solid var(--color-blue-100);
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.78rem;
  color: var(--color-blue-800);
  background: var(--color-panel-soft);
}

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
.btn-preset.active { background: var(--color-green-100); border-color: var(--color-green-800); color: var(--color-green-800); font-weight: 700; }

.btn-secondary {
  background: var(--color-panel-soft);
  border: 1px solid var(--color-blue-100);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 0.72rem;
  color: var(--color-blue-800);
}
.btn-secondary:hover { background: var(--color-blue-100); }
</style>
