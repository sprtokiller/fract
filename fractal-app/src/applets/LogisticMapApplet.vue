<script setup lang="ts">
import { ref, reactive, watch, onMounted, onUnmounted, computed } from 'vue';
import AppletFrame from '../components/AppletFrame.vue';
import ControlPanel from '../components/ControlPanel.vue';
import { logisticNext } from '../utils/math';

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const state = reactive({
  r: 3.2,
  x0: 0.42,
  speed: 6,
  paused: false,
  showN: 120,
  values: [] as number[],
  currentX: 0.42,
  tick: 0,
});

const PRESETS = [
  { label: 'r = 2.7 – stable', r: 2.7 },
  { label: 'r = 3.2 – oscillation', r: 3.2 },
  { label: 'r = 3.55 – multi-periodic', r: 3.55 },
  { label: 'r = 3.9 – chaos', r: 3.9 },
];

const interpretation = computed(() => {
  const r = state.r;
  if (r < 1) return 'The system gradually dies out.';
  if (r < 3) return 'The system settles at a single value.';
  if (r < 3.45) return 'The system oscillates between several values.';
  if (r < 3.57) return 'Oscillations branch into more complex cycles.';
  return 'The system enters a chaotic regime.';
});

const isChaotic = computed(() => state.r >= 3.57);

function reset() {
  state.values = [];
  state.currentX = state.x0;
  state.tick = 0;
}

function randomStart() {
  state.x0 = Math.round((0.05 + Math.random() * 0.9) * 1000) / 1000;
  reset();
}

watch(() => [state.r, state.x0], () => reset());

let rafId = 0;
let lastTime = 0;
let accumulator = 0;

function draw() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const container = containerRef.value;
  if (!container) return;
  const dpr = window.devicePixelRatio || 1;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (canvas.width !== Math.round(w * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  ctx.fillStyle = '#edf4f8';
  ctx.fillRect(0, 0, cw, ch);

  const padL = 40 * dpr, padR = 16 * dpr, padT = 16 * dpr, padB = 30 * dpr;
  const plotW = cw - padL - padR;
  const plotH = ch - padT - padB;

  ctx.strokeStyle = '#b8cfe8';
  ctx.lineWidth = dpr;
  for (let v = 0; v <= 1; v += 0.25) {
    const y = padT + plotH * (1 - v);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
    ctx.fillStyle = '#637083';
    ctx.font = `${10 * dpr}px monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(v.toFixed(2), padL - 4 * dpr, y + 3 * dpr);
  }

  const n = state.showN;
  const vals = state.values.slice(-n);

  if (vals.length > 1) {
    ctx.strokeStyle = '#084681';
    ctx.lineWidth = 1.5 * dpr;
    ctx.beginPath();
    vals.forEach((v, i) => {
      const x = padL + (i / (n - 1)) * plotW;
      const y = padT + plotH * (1 - v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (vals.length > 0) {
      const last = vals[vals.length - 1];
      const lx = padL + ((vals.length - 1) / (n - 1)) * plotW;
      const ly = padT + plotH * (1 - last);
      ctx.beginPath();
      ctx.arc(lx, ly, 5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = '#2b7d3f';
      ctx.fill();
    }
  }

  ctx.strokeStyle = '#084681';
  ctx.lineWidth = 1.5 * dpr;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();

  ctx.fillStyle = '#637083';
  ctx.font = `${9 * dpr}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('iteration →', padL + plotW / 2, ch - 4 * dpr);
}

function tick(time: number) {
  if (!state.paused) {
    const dt = lastTime ? time - lastTime : 0;
    accumulator += dt;
    const msPerStep = 1000 / (state.speed * 4);
    while (accumulator >= msPerStep) {
      state.currentX = logisticNext(state.currentX, state.r);
      state.values.push(state.currentX);
      if (state.values.length > 300) state.values.shift();
      state.tick++;
      accumulator -= msPerStep;
    }
  }
  lastTime = time;
  draw();
  rafId = requestAnimationFrame(tick);
}

onMounted(() => {
  reset();
  rafId = requestAnimationFrame(tick);
});

onUnmounted(() => cancelAnimationFrame(rafId));
</script>

<template>
  <AppletFrame
    title="Logistic Map Explorer"
    subtitle="Watch how changing parameter r transforms the system's behaviour from stable to chaotic."
  >
    <template #visual>
      <div ref="containerRef" class="canvas-container">
        <canvas ref="canvasRef" aria-label="Time series of the logistic map" />
        <div v-if="isChaotic" class="chaos-badge">⚠ Chaotic regime</div>
      </div>
    </template>

    <template #controls>
      <ControlPanel>
        <div class="ctrl-group">
          <label class="ctrl-label">
            Parameter r
            <strong>{{ state.r.toFixed(3) }}</strong>
          </label>
          <input type="range" min="0" max="4" step="0.001" v-model.number="state.r" aria-label="Parameter r" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">
            Initial x₀
            <strong>{{ state.x0.toFixed(3) }}</strong>
          </label>
          <input type="range" min="0.01" max="0.99" step="0.001" v-model.number="state.x0" aria-label="Initial value x0" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">
            Speed
            <strong>{{ state.speed }}×</strong>
          </label>
          <input type="range" min="1" max="20" step="1" v-model.number="state.speed" aria-label="Animation speed" />
        </div>

        <div class="ctrl-group">
          <label class="ctrl-label">
            Points shown
            <strong>{{ state.showN }}</strong>
          </label>
          <input type="range" min="20" max="300" step="10" v-model.number="state.showN" aria-label="Number of points shown" />
        </div>

        <div class="ctrl-row">
          <button class="btn-secondary" @click="state.paused = !state.paused">
            {{ state.paused ? '▶ Play' : '⏸ Pause' }}
          </button>
          <button class="btn-secondary" @click="reset()">↺ Reset</button>
          <button class="btn-secondary" @click="randomStart()">🎲 Random start</button>
        </div>

        <div class="presets">
          <p class="presets-label">Presets:</p>
          <button
            v-for="p in PRESETS"
            :key="p.r"
            class="btn-preset"
            :class="{ active: Math.abs(state.r - p.r) < 0.001 }"
            @click="state.r = p.r"
          >{{ p.label }}</button>
        </div>

        <div class="interpretation" :class="{ chaotic: isChaotic }">
          {{ interpretation }}
        </div>

        <div class="current-x">
          x<sub>n</sub> = <strong>{{ state.currentX.toFixed(4) }}</strong>
          &nbsp;&nbsp; n = {{ state.tick }}
        </div>
      </ControlPanel>
    </template>

    <template #info>
      <p>Start by observing r = 2.7. Then switch to 3.2, 3.55, and 3.9. The rule does not change, but the behaviour of the system changes fundamentally.</p>
      <p style="margin-top:0.4rem"><strong>What to watch:</strong> How quickly the system settles. When one value becomes two. When oscillation becomes chaos.</p>
    </template>
  </AppletFrame>
</template>

<style scoped>
.canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
}
canvas { display: block; }

.chaos-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: var(--color-accent-orange);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 20px;
}

.ctrl-group { display: flex; flex-direction: column; gap: 4px; }
.ctrl-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: var(--color-muted);
}
.ctrl-label strong { color: var(--color-blue-800); }

input[type="range"] { width: 100%; }

.ctrl-row { display: flex; gap: 4px; flex-wrap: wrap; }

.btn-secondary {
  flex: 1;
  background: var(--color-panel-soft);
  border: 1px solid var(--color-blue-100);
  border-radius: 8px;
  padding: 4px 6px;
  font-size: 0.72rem;
  color: var(--color-blue-800);
  white-space: nowrap;
}
.btn-secondary:hover { background: var(--color-blue-100); }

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

.interpretation {
  background: var(--color-blue-100);
  border-radius: 8px;
  padding: 6px 8px;
  font-size: 0.78rem;
  color: var(--color-blue-800);
  font-weight: 600;
}
.interpretation.chaotic { background: #fdebd0; color: #a04000; }

.current-x {
  font-size: 0.78rem;
  font-family: monospace;
  color: var(--color-ink);
  background: var(--color-panel-soft);
  padding: 5px 8px;
  border-radius: 8px;
}
</style>
