<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import type { SectionDefinition } from '../data/sections';
import ProgressNav from './ProgressNav.vue';

const props = defineProps<{
  sections: SectionDefinition[];
  activeIndex: number;
}>();

const emit = defineEmits<{
  (e: 'navigate', index: number): void;
  (e: 'next'): void;
  (e: 'previous'): void;
}>();

const activeSection = computed(() => props.sections[props.activeIndex]);

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (e.key === 'PageDown') { e.preventDefault(); emit('next'); }
  else if (e.key === 'PageUp') { e.preventDefault(); emit('previous'); }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="app-logo">
        <span class="logo-icon">∞</span>
        <span class="logo-text">Fractals</span>
      </div>
      <ProgressNav
        :sections="sections"
        :active-index="activeIndex"
        @navigate="(i) => emit('navigate', i)"
        @previous="emit('previous')"
        @next="emit('next')"
      />
      <div class="app-step-label">
        <span v-if="activeSection.type === 'applet'">Step {{ activeSection.step }}/5</span>
        <span v-else>{{ activeSection.navLabel }}</span>
      </div>
    </header>

    <main class="app-main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-header {
  height: 54px;
  flex-shrink: 0;
  background: var(--color-blue-900);
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  padding: 0 0.5rem;
  gap: 0.5rem;
  box-shadow: 0 2px 12px rgba(4, 43, 80, 0.4);
  z-index: 10;
}

.app-logo {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0 0.5rem;
  flex-shrink: 0;
}
.logo-icon {
  font-size: 1.4rem;
  color: var(--color-green-600);
  line-height: 1;
}
.logo-text {
  font-size: 0.9rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.04em;
}

.app-step-label {
  font-size: 0.75rem;
  color: var(--color-blue-100);
  white-space: nowrap;
  padding: 0 0.5rem;
  flex-shrink: 0;
}

.app-main {
  flex: 1;
  overflow: hidden;
  position: relative;
}
</style>
