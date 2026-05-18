<script setup lang="ts">
import type { SlideContent } from '../data/sections';
import FormulaBlock from './FormulaBlock.vue';
import PlaceholderImage from './PlaceholderImage.vue';

const props = defineProps<{ content: SlideContent }>();
const emit = defineEmits<{ (e: 'next'): void }>();
</script>

<template>
  <div class="slide">
    <div class="slide-content">
      <div class="slide-text">
        <p v-if="content.eyebrow" class="eyebrow">{{ content.eyebrow }}</p>
        <h1 class="slide-title">{{ content.title }}</h1>

        <p v-for="(p, i) in content.paragraphs" :key="i" class="slide-para">{{ p }}</p>

        <ul v-if="content.bullets" class="slide-bullets">
          <li v-for="(b, i) in content.bullets" :key="i">{{ b }}</li>
        </ul>

        <FormulaBlock v-if="content.formulaHtml" :html="content.formulaHtml" />

        <div v-if="content.keyInsight" class="key-insight">
          <span class="key-insight-icon">💡</span>
          <p>{{ content.keyInsight }}</p>
        </div>

        <button v-if="content.ctaLabel" class="cta-btn" @click="emit('next')">
          {{ content.ctaLabel }} →
        </button>
      </div>

      <div v-if="content.visual" class="slide-visual">
        <PlaceholderImage
          v-if="content.visual?.type === 'placeholder'"
          :label="content.visual.label"
          :description="content.visual.description"
        />
        <div v-else-if="content.visual?.type === 'svg'" class="logistic-preview">
          <svg viewBox="0 0 300 140" xmlns="http://www.w3.org/2000/svg">
            <rect width="300" height="140" fill="#edf4f8" rx="8"/>
            <text x="10" y="18" font-size="9" fill="#637083" font-family="monospace">Stable</text>
            <line x1="10" y1="75" x2="90" y2="75" stroke="#084681" stroke-width="1.5" stroke-linecap="round"/>
            <text x="110" y="18" font-size="9" fill="#637083" font-family="monospace">Oscillation</text>
            <path d="M110 90 L130 60 L150 90 L170 60 L190 90" stroke="#084681" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            <text x="210" y="18" font-size="9" fill="#637083" font-family="monospace">Chaos</text>
            <path d="M210 70 L220 30 L230 80 L240 40 L250 75 L260 20 L270 60 L280 45 L290 90" stroke="#f28c38" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            <line x1="10" y1="110" x2="290" y2="110" stroke="#dcecf7" stroke-width="1"/>
            <text x="10" y="125" font-size="8" fill="#637083">n = 0</text>
            <text x="260" y="125" font-size="8" fill="#637083">n = 50</text>
          </svg>
        </div>

        <div v-else-if="content.visual?.type === 'image'" class="image-visual">
          <img :src="content.visual.src" :alt="content.visual.label" class="slide-image" />
        </div>

        <div v-else-if="content.visual?.type === 'logo'" class="logo-visual">
          <img :src="content.visual.src" :alt="content.visual.label" class="logo-image" />
          <p v-if="content.visual.author" class="logo-author">{{ content.visual.author }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slide {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  display: flex;
  align-items: center;
  padding: 2rem;
}

.slide-content {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 2.5rem;
  align-items: start;
}

@media (max-width: 900px) {
  .slide-content {
    grid-template-columns: 1fr;
  }
  .slide-visual { order: -1; }
}

.slide-text { display: flex; flex-direction: column; gap: 1rem; }

.eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--color-green-800);
}

.slide-title {
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  font-weight: 800;
  line-height: 1.2;
  color: var(--color-blue-900);
}

.slide-para {
  font-size: 1rem;
  line-height: 1.65;
  color: var(--color-ink);
}

.slide-bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.slide-bullets li {
  padding-left: 1.2rem;
  position: relative;
  color: var(--color-ink);
  font-size: 0.95rem;
  line-height: 1.55;
}
.slide-bullets li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: var(--color-green-800);
  font-weight: 700;
}

.key-insight {
  display: flex;
  gap: 0.75rem;
  background: var(--color-green-100);
  border-left: 3px solid var(--color-green-800);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  padding: 0.85rem 1rem;
  align-items: flex-start;
}
.key-insight-icon { font-size: 1.1rem; flex-shrink: 0; }
.key-insight p { font-weight: 600; color: var(--color-blue-900); font-size: 0.95rem; line-height: 1.5; }

.cta-btn {
  align-self: flex-start;
  background: var(--color-green-800);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  padding: 0.7rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  transition: background 0.15s, transform 0.1s;
}
.cta-btn:hover { background: var(--color-green-600); transform: translateY(-1px); }
.cta-btn:focus-visible { outline: 2px solid var(--color-green-600); outline-offset: 2px; }

.slide-visual {
  background: var(--color-panel);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  overflow: hidden;
  min-height: 200px;
  display: flex;
  align-items: stretch;
}
.slide-visual > * { flex: 1; }

.logistic-preview {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.logistic-preview svg { width: 100%; height: auto; }
.visual-caption { font-size: 0.75rem; color: var(--color-muted); text-align: center; }

.image-visual {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.slide-image {
  width: 100%;
  height: auto;
  border-radius: var(--radius-md);
  display: block;
}

.logo-visual {
  padding: 2rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  width: 100%;
}
.logo-image {
  width: 80%;
  max-width: 220px;
  height: auto;
  display: block;
}
.logo-author {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-muted);
  text-align: center;
}
</style>
