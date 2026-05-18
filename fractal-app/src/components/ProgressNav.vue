<script setup lang="ts">
import type { SectionDefinition } from '../data/sections';

const props = defineProps<{
  sections: SectionDefinition[];
  activeIndex: number;
}>();

const emit = defineEmits<{
  (e: 'navigate', index: number): void;
  (e: 'previous'): void;
  (e: 'next'): void;
}>();

function dotClass(i: number, s: SectionDefinition): string {
  const classes = ['dot'];
  if (s.type === 'applet') classes.push('dot--applet');
  else classes.push('dot--slide');
  if (i === props.activeIndex) classes.push('dot--active');
  else if (i < props.activeIndex) classes.push('dot--done');
  return classes.join(' ');
}
</script>

<template>
  <nav class="progress-nav" aria-label="Section navigation">
    <button
      class="nav-btn nav-btn--prev"
      :disabled="activeIndex === 0"
      aria-label="Previous section"
      @click="emit('previous')"
    >&#8592;</button>

    <div class="dots-scroll">
      <div class="dots">
        <button
          v-for="(s, i) in sections"
          :key="s.id"
          :class="dotClass(i, s)"
          :aria-label="s.navLabel"
          :title="s.navLabel"
          :aria-current="i === activeIndex ? 'step' : undefined"
          @click="emit('navigate', i)"
        >
          <span v-if="s.type === 'applet'" class="dot-label">{{ s.step }}</span>
        </button>
      </div>
    </div>

    <button
      class="nav-btn nav-btn--next"
      :disabled="activeIndex === sections.length - 1"
      aria-label="Next section"
      @click="emit('next')"
    >&#8594;</button>
  </nav>
</template>

<style scoped>
.progress-nav {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  height: 100%;
}

.dots-scroll {
  flex: 1;
  overflow-x: auto;
  scrollbar-width: none;
}
.dots-scroll::-webkit-scrollbar { display: none; }

.dots {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  justify-content: center;
}

.dot {
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.15s, background 0.2s, box-shadow 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0;
}

.dot--slide {
  width: 8px;
  height: 8px;
  background: var(--color-blue-100);
}

.dot--applet {
  width: 28px;
  height: 28px;
  background: var(--color-blue-800);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--color-blue-100);
}

.dot-label {
  pointer-events: none;
}

.dot--active {
  background: var(--color-green-800) !important;
  color: #fff !important;
  box-shadow: 0 0 0 3px rgba(43, 125, 63, 0.3);
  transform: scale(1.15);
}

.dot--done.dot--slide { background: var(--color-blue-700); opacity: 0.6; }
.dot--done.dot--applet { background: var(--color-blue-700); }

.dot:hover:not(.dot--active) { transform: scale(1.2); }
.dot:focus-visible { outline: 2px solid var(--color-green-600); outline-offset: 2px; }

.nav-btn {
  background: none;
  border: 1.5px solid rgba(255,255,255,0.25);
  color: #fff;
  border-radius: 8px;
  width: 32px;
  height: 32px;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, border-color 0.15s;
  flex-shrink: 0;
}
.nav-btn:hover:not(:disabled) { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.5); }
.nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.nav-btn:focus-visible { outline: 2px solid var(--color-green-600); outline-offset: 2px; }
</style>
