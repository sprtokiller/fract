<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import AppletFrame from '../components/AppletFrame.vue';
import ControlPanel from '../components/ControlPanel.vue';
import { type ColourMapName, getColour } from '../utils/colourMaps';
import { mapRange } from '../utils/math';

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const view = reactive({ xMin: -2.5, xMax: 1.0, yMin: -1.25, yMax: 1.25 });
const ctrl = reactive({
  maxIter: 300,
  colourMap: 'blueDepth' as ColourMapName,
  hoverC: null as { re: number; im: number } | null,
  zoom: 1,
  dirty: true,
});

const COLOUR_MAPS: { value: ColourMapName; label: string }[] = [
  { value: 'blueDepth', label: 'Blue depth' },
  { value: 'greenEscape', label: 'Green escape' },
  { value: 'spectrum', label: 'Spectrum' },
  { value: 'mono', label: 'Monochrome structure' },
];

const INTERESTING = [
  { label: 'Spiral arm', x: -0.7269, y: 0.1889, zoom: 200 },
  { label: 'Seahorse Valley', x: -0.7436, y: 0.1319, zoom: 2000 },
  { label: 'Minibrot', x: -1.7686, y: 0.0, zoom: 50 },
];

function getSize() {
  const c = containerRef.value;
  if (!c) return { w: 0, h: 0 };
  return { w: c.clientWidth, h: c.clientHeight };
}

function ensureCanvas() {
  const canvas = canvasRef.value;
  const { w, h } = getSize();
  if (!canvas || !w) return false;
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw; canvas.height = ph;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctrl.dirty = true;
  }
  return true;
}

function mandelbrotIter(cr: number, ci: number, maxIter: number): { iter: number; zr: number; zi: number } {
  let zr = 0, zi = 0, iter = 0;
  while (zr * zr + zi * zi <= 4 && iter < maxIter) {
    const zrn = zr * zr - zi * zi + cr;
    zi = 2 * zr * zi + ci;
    zr = zrn;
    iter++;
  }
  return { iter, zr, zi };
}

function render() {
  if (!ensureCanvas()) return;
  const canvas = canvasRef.value!;
  if (!ctrl.dirty) return;
  const cw = canvas.width, ch = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const imgData = new ImageData(cw, ch);
  const data = imgData.data;
  const maxIter = ctrl.maxIter;

  for (let py = 0; py < ch; py++) {
    const ci = mapRange(py, 0, ch, view.yMax, view.yMin);
    for (let px = 0; px < cw; px++) {
      const cr = mapRange(px, 0, cw, view.xMin, view.xMax);
      const { iter, zr, zi } = mandelbrotIter(cr, ci, maxIter);
      const idx = (py * cw + px) * 4;
      if (iter === maxIter) {
        data[idx] = 4; data[idx + 1] = 31; data[idx + 2] = 58; data[idx + 3] = 255;
      } else {
        const smooth = iter + 1 - Math.log(Math.log(Math.sqrt(zr * zr + zi * zi))) / Math.LN2;
        const t = Math.max(0, Math.min(1, smooth / maxIter));
        const c = getColour(ctrl.colourMap, t);
        data[idx] = c.r; data[idx + 1] = c.g; data[idx + 2] = c.b; data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  ctrl.dirty = false;
}

let rafId = 0;
function loop() { render(); rafId = requestAnimationFrame(loop); }

function resetView() {
  view.xMin = -2.5; view.xMax = 1.0; view.yMin = -1.25; view.yMax = 1.25;
  ctrl.zoom = 1; ctrl.dirty = true;
}

function zoomTo(cx: number, cy: number, factor: number) {
  const xSpan = (view.xMax - view.xMin) * factor;
  const ySpan = (view.yMax - view.yMin) * factor;
  view.xMin = cx - xSpan / 2; view.xMax = cx + xSpan / 2;
  view.yMin = cy - ySpan / 2; view.yMax = cy + ySpan / 2;
  ctrl.zoom /= factor;
  ctrl.dirty = true;
}

function goToInteresting(p: typeof INTERESTING[0]) {
  const size = 2.5 / p.zoom;
  view.xMin = p.x - size; view.xMax = p.x + size;
  view.yMin = p.y - size * 0.6; view.yMax = p.y + size * 0.6;
  ctrl.zoom = p.zoom;
  ctrl.dirty = true;
}

let dragging = false;
let dragX = 0, dragY = 0;
let dragXMin = 0, dragXMax = 0, dragYMin = 0, dragYMax = 0;

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const canvas = canvasRef.value!;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  const fy = (e.clientY - rect.top) / rect.height;
  const cx = mapRange(fx, 0, 1, view.xMin, view.xMax);
  const cy = mapRange(fy, 0, 1, view.yMax, view.yMin);
  zoomTo(cx, cy, e.deltaY > 0 ? 1.25 : 0.8);
}

function onMouseDown(e: MouseEvent) {
  dragging = true;
  dragX = e.clientX; dragY = e.clientY;
  dragXMin = view.xMin; dragXMax = view.xMax;
  dragYMin = view.yMin; dragYMax = view.yMax;
}

function onMouseMove(e: MouseEvent) {
  const canvas = canvasRef.value!;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  const fy = (e.clientY - rect.top) / rect.height;
  ctrl.hoverC = {
    re: mapRange(fx, 0, 1, view.xMin, view.xMax),
    im: mapRange(fy, 0, 1, view.yMax, view.yMin),
  };
  if (dragging) {
    const dx = (e.clientX - dragX) / rect.width;
    const dy = (e.clientY - dragY) / rect.height;
    const xSpan = dragXMax - dragXMin;
    const ySpan = dragYMax - dragYMin;
    view.xMin = dragXMin - dx * xSpan; view.xMax = dragXMax - dx * xSpan;
    view.yMin = dragYMin + dy * ySpan; view.yMax = dragYMax + dy * ySpan;
    ctrl.dirty = true;
  }
}

function onMouseUp(e: MouseEvent) {
  if (!dragging) return;
  const dx = Math.abs(e.clientX - dragX);
  const dy = Math.abs(e.clientY - dragY);
  if (dx < 3 && dy < 3) {
    const canvas = canvasRef.value!;
    const rect = canvas.getBoundingClientRect();
    const fx = (e.clientX - rect.left) / rect.width;
    const fy = (e.clientY - rect.top) / rect.height;
    const cx = mapRange(fx, 0, 1, view.xMin, view.xMax);
    const cy = mapRange(fy, 0, 1, view.yMax, view.yMin);
    const factor = e.shiftKey ? 1.5 : 0.5;
    zoomTo(cx, cy, factor);
  }
  dragging = false;
}

function onMouseLeave() { dragging = false; ctrl.hoverC = null; }

let ro: ResizeObserver | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
  }
  ro = new ResizeObserver(() => { ctrl.dirty = true; });
  if (containerRef.value) ro.observe(containerRef.value);
  rafId = requestAnimationFrame(loop);
});

onUnmounted(() => { cancelAnimationFrame(rafId); ro?.disconnect(); });
</script>

<template>
  <AppletFrame
    title="Mandelbrot Explorer"
    subtitle="Every pixel is a different experiment: does the value z escape to infinity, or does it remain bounded?"
  >
    <template #visual>
      <div ref="containerRef" class="canvas-container">
        <canvas ref="canvasRef" aria-label="Mandelbrot set" />
        <div v-if="ctrl.hoverC" class="hover-info">
          c = {{ ctrl.hoverC.re.toFixed(6) }} + {{ ctrl.hoverC.im.toFixed(6) }}i
        </div>
        <div class="zoom-info">zoom ×{{ ctrl.zoom.toFixed(0) }}</div>
      </div>
    </template>

    <template #controls>
      <ControlPanel>
        <div class="ctrl-group">
          <label class="ctrl-label">Max. iterations <strong>{{ ctrl.maxIter }}</strong></label>
          <input type="range" min="50" max="1500" step="50" v-model.number="ctrl.maxIter" @change="ctrl.dirty = true" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">Colour map</label>
          <select v-model="ctrl.colourMap" @change="ctrl.dirty = true" class="select">
            <option v-for="m in COLOUR_MAPS" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
        </div>

        <div class="presets">
          <p class="presets-label">Points of interest:</p>
          <button v-for="p in INTERESTING" :key="p.label" class="btn-preset" @click="goToInteresting(p)">
            {{ p.label }}
          </button>
        </div>

        <button class="btn-secondary full" @click="resetView()">↺ Reset view</button>

        <div class="hint">
          <strong>Controls:</strong> Scroll = zoom, drag = pan, click = zoom in, Shift+click = zoom out.
        </div>
      </ControlPanel>
    </template>

    <template #info>
      <p><strong>What to watch:</strong> The boundary is far more complex than the interior or exterior. Under magnification, similar but not identical structures appear.</p>
      <p style="margin-top:0.4rem">Black region = point remains bounded. Colour = rate of escape to infinity.</p>
    </template>
  </AppletFrame>
</template>

<style scoped>
.canvas-container { width: 100%; height: 100%; position: relative; cursor: crosshair; }
canvas { display: block; }

.hover-info {
  position: absolute;
  bottom: 8px;
  left: 8px;
  background: rgba(4,43,80,0.9);
  color: #dcecf7;
  font-family: monospace;
  font-size: 0.72rem;
  padding: 3px 8px;
  border-radius: 6px;
  pointer-events: none;
}

.zoom-info {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(4,43,80,0.75);
  color: #dcecf7;
  font-family: monospace;
  font-size: 0.72rem;
  padding: 3px 8px;
  border-radius: 6px;
}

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

.hint {
  font-size: 0.72rem;
  color: var(--color-muted);
  line-height: 1.5;
}
</style>
