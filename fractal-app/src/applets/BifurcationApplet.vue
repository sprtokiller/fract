<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import AppletFrame from '../components/AppletFrame.vue';
import ControlPanel from '../components/ControlPanel.vue';
import { logisticNext, mapRange } from '../utils/math';

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const state = reactive({
  rMin: 2.5,
  rMax: 4.0,
  warmup: 400,
  draw: 160,
  quality: 1.0,
  hoverR: null as number | null,
  hoverX: null as number | null,
  dirty: true,
});

type ViewState = { rMin: number; rMax: number };
const view = reactive<ViewState>({ rMin: 2.5, rMax: 4.0 });

let imgData: ImageData | null = null;
let rafId = 0;
let isPanning = false;
let panStartX = 0;
let panStartRMin = 0;
let panStartRMax = 0;
let debounceTimer = 0;

const QUICK_VIEWS = [
  { label: 'First bifurcation', rMin: 2.8, rMax: 3.3 },
  { label: 'Road to chaos', rMin: 3.4, rMax: 3.7 },
  { label: 'Order window', rMin: 3.82, rMax: 3.87 },
  { label: 'Full view', rMin: 2.5, rMax: 4.0 },
];

function getCanvasDims() {
  const canvas = canvasRef.value;
  const container = containerRef.value;
  if (!canvas || !container) return null;
  const dpr = window.devicePixelRatio || 1;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (canvas.width !== Math.round(w * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    state.dirty = true;
  }
  return { cw: canvas.width, ch: canvas.height, dpr };
}

function computeBifurcation(cw: number, ch: number) {
  imgData = new ImageData(cw, ch);
  const data = imgData.data;
  const step = Math.max(1, Math.round(1 / state.quality));

  for (let px = 0; px < cw; px += step) {
    const r = mapRange(px, 0, cw, view.rMin, view.rMax);
    let x = 0.5;
    for (let i = 0; i < state.warmup; i++) x = logisticNext(x, r);
    for (let i = 0; i < state.draw; i++) {
      x = logisticNext(x, r);
      const py = Math.round(mapRange(x, 0, 1, ch - 1, 0));
      const t = x;
      const idx = (py * cw + px) * 4;
      if (idx >= 0 && idx < data.length - 3) {
        const r2 = Math.round(mapRange(t, 0, 1, 25, 25));
        const g2 = Math.round(mapRange(t, 0, 0.5, 167, 243));
        const b2 = Math.round(mapRange(t, 0.5, 1, 206, 78));
        data[idx] = r2;
        data[idx + 1] = g2;
        data[idx + 2] = b2;
        data[idx + 3] = 200;
        if (step > 1) {
          for (let dx = 1; dx < step && px + dx < cw; dx++) {
            const idx2 = (py * cw + px + dx) * 4;
            data[idx2] = r2; data[idx2 + 1] = g2; data[idx2 + 2] = b2; data[idx2 + 3] = 200;
          }
        }
      }
    }
  }
}

function render() {
  const dims = getCanvasDims();
  if (!dims) return;
  const { cw, ch } = dims;
  const canvas = canvasRef.value!;
  const ctx = canvas.getContext('2d')!;

  if (state.dirty) {
    ctx.fillStyle = '#042b50';
    ctx.fillRect(0, 0, cw, ch);
    computeBifurcation(cw, ch);
    if (imgData) ctx.putImageData(imgData, 0, 0);

    const dpr = dims.dpr;
    ctx.strokeStyle = '#1a4a70';
    ctx.lineWidth = dpr;
    ctx.font = `${9 * dpr}px monospace`;
    ctx.fillStyle = '#8ab4cc';
    ctx.textAlign = 'center';
    for (let r = Math.ceil(view.rMin * 10) / 10; r <= view.rMax; r = Math.round((r + 0.1) * 100) / 100) {
      const px = mapRange(r, view.rMin, view.rMax, 0, cw);
      ctx.beginPath(); ctx.moveTo(px, ch - 12 * dpr); ctx.lineTo(px, ch); ctx.stroke();
      if (r % 0.5 < 0.05) ctx.fillText(r.toFixed(1), px, ch - 14 * dpr);
    }
    state.dirty = false;
  } else if (imgData) {
    ctx.putImageData(imgData, 0, 0);
  }

  if (state.hoverR !== null) {
    const dpr = dims.dpr;
    const px = mapRange(state.hoverR, view.rMin, view.rMax, 0, cw);
    ctx.strokeStyle = 'rgba(43,125,63,0.6)';
    ctx.lineWidth = 1.5 * dpr;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, ch); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(4,43,80,0.85)';
    const txt = `r = ${state.hoverR.toFixed(4)}`;
    ctx.font = `${10 * dpr}px monospace`;
    const tw = ctx.measureText(txt).width;
    const bx = Math.min(px + 5 * dpr, cw - tw - 8 * dpr);
    ctx.fillRect(bx - 3 * dpr, 8 * dpr, tw + 6 * dpr, 16 * dpr);
    ctx.fillStyle = '#dcecf7';
    ctx.textAlign = 'left';
    ctx.fillText(txt, bx, 20 * dpr);
  }
}

function scheduleRender() {
  clearTimeout(debounceTimer);
  state.dirty = true;
  debounceTimer = window.setTimeout(() => { state.dirty = true; }, 50);
}

function loop() {
  render();
  rafId = requestAnimationFrame(loop);
}

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  const rAtCursor = mapRange(fx, 0, 1, view.rMin, view.rMax);
  const factor = e.deltaY > 0 ? 1.15 : 0.87;
  const span = (view.rMax - view.rMin) * factor;
  view.rMin = rAtCursor - fx * span;
  view.rMax = rAtCursor + (1 - fx) * span;
  view.rMin = Math.max(0, view.rMin);
  view.rMax = Math.min(4, view.rMax);
  scheduleRender();
}

function onMouseDown(e: MouseEvent) {
  isPanning = true;
  panStartX = e.clientX;
  panStartRMin = view.rMin;
  panStartRMax = view.rMax;
}

function onMouseMove(e: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const fx = (e.clientX - rect.left) / rect.width;
  state.hoverR = mapRange(fx, 0, 1, view.rMin, view.rMax);

  if (isPanning) {
    const dx = (e.clientX - panStartX) / rect.width;
    const span = panStartRMax - panStartRMin;
    view.rMin = Math.max(0, panStartRMin - dx * span);
    view.rMax = Math.min(4, panStartRMax - dx * span);
    scheduleRender();
  }
}

function onMouseUp() { isPanning = false; }
function onMouseLeave() { isPanning = false; state.hoverR = null; }

function onDblClick() {
  view.rMin = 2.5; view.rMax = 4.0;
  scheduleRender();
}

function setQuickView(v: { rMin: number; rMax: number }) {
  view.rMin = v.rMin; view.rMax = v.rMax;
  scheduleRender();
}

let ro: ResizeObserver | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (canvas) {
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('dblclick', onDblClick);
  }
  ro = new ResizeObserver(() => scheduleRender());
  if (containerRef.value) ro.observe(containerRef.value);
  rafId = requestAnimationFrame(loop);
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  ro?.disconnect();
});
</script>

<template>
  <AppletFrame
    title="Bifurcation Explorer"
    subtitle="Long-term behaviour of the logistic map for all r. Scroll to zoom, drag to pan."
  >
    <template #visual>
      <div ref="containerRef" class="canvas-container">
        <canvas ref="canvasRef" aria-label="Bifurcation diagram of the logistic map" />
        <div v-if="state.hoverR !== null" class="hover-info">
          r = {{ state.hoverR.toFixed(4) }}
        </div>
      </div>
    </template>

    <template #controls>
      <ControlPanel>
        <div class="ctrl-group">
          <label class="ctrl-label">Warmup iterations <strong>{{ state.warmup }}</strong></label>
          <input type="range" min="100" max="800" step="50" v-model.number="state.warmup" @change="scheduleRender()" />
        </div>
        <div class="ctrl-group">
          <label class="ctrl-label">Plotted iterations <strong>{{ state.draw }}</strong></label>
          <input type="range" min="40" max="400" step="20" v-model.number="state.draw" @change="scheduleRender()" />
        </div>
        <div class="ctrl-group">
          <label class="ctrl-label">Quality <strong>{{ state.quality === 1 ? 'High' : state.quality === 0.5 ? 'Medium' : 'Low' }}</strong></label>
          <input type="range" min="0.25" max="1" step="0.25" v-model.number="state.quality" @change="scheduleRender()" />
        </div>

        <div class="presets">
          <p class="presets-label">Quick zoom:</p>
          <button v-for="v in QUICK_VIEWS" :key="v.label" class="btn-preset" @click="setQuickView(v)">
            {{ v.label }}
          </button>
        </div>

        <button class="btn-secondary full" @click="onDblClick()">↺ Reset view</button>

        <div class="view-info">
          <span>r ∈ [{{ view.rMin.toFixed(3) }}, {{ view.rMax.toFixed(3) }}]</span>
        </div>

        <div class="legend">
          <p class="legend-title">Colour legend</p>
          <div class="legend-grad" />
          <div class="legend-labels"><span>x → 0</span><span>x → 1</span></div>
        </div>
      </ControlPanel>
    </template>

    <template #info>
      <p><strong>What to watch:</strong> How one branch splits into two. How the pattern repeats under magnification. Regular windows appear within the chaotic region.</p>
      <p style="margin-top:0.4rem"><strong>Controls:</strong> Scroll wheel = zoom, drag = pan, double-click = reset.</p>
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
  background: rgba(4,43,80,0.85);
  color: #dcecf7;
  font-family: monospace;
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 6px;
  pointer-events: none;
}

.ctrl-group { display: flex; flex-direction: column; gap: 4px; }
.ctrl-label { display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--color-muted); }
.ctrl-label strong { color: var(--color-blue-800); }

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

.view-info {
  font-family: monospace;
  font-size: 0.72rem;
  color: var(--color-muted);
  text-align: center;
}

.legend { display: flex; flex-direction: column; gap: 3px; }
.legend-title { font-size: 0.72rem; color: var(--color-muted); }
.legend-grad {
  height: 10px;
  border-radius: 5px;
  background: linear-gradient(to right, #19a7ce, #2b7d3f, #f2c14e);
}
.legend-labels { display: flex; justify-content: space-between; font-size: 0.65rem; color: var(--color-muted); }
</style>
