<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { sections } from './data/sections';
import AppShell from './components/AppShell.vue';
import SlideView from './components/SlideView.vue';
import LogisticMapApplet from './applets/LogisticMapApplet.vue';
import BifurcationApplet from './applets/BifurcationApplet.vue';
import MandelbrotApplet from './applets/MandelbrotApplet.vue';
import JuliaPlaygroundApplet from './applets/JuliaPlaygroundApplet.vue';
import MandelbulbApplet from './applets/MandelbulbApplet.vue';

const activeIndex = ref(0);

const activeSection = computed(() => sections[activeIndex.value]);

function navigate(index: number) {
  if (index === activeIndex.value) return;
  activeIndex.value = index;
}

function next() {
  if (activeIndex.value < sections.length - 1) navigate(activeIndex.value + 1);
}

function previous() {
  if (activeIndex.value > 0) navigate(activeIndex.value - 1);
}

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') previous();
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <AppShell
    :sections="sections"
    :active-index="activeIndex"
    @navigate="navigate"
    @next="next"
    @previous="previous"
  >
    <Transition name="section" mode="out-in">
      <div class="section-wrapper" :key="activeIndex">
        <template v-if="activeSection.type === 'slide' && activeSection.content">
          <SlideView :content="activeSection.content" @next="next" />
        </template>
        <template v-else-if="activeSection.applet === 'logistic'">
          <LogisticMapApplet />
        </template>
        <template v-else-if="activeSection.applet === 'bifurcation'">
          <BifurcationApplet />
        </template>
        <template v-else-if="activeSection.applet === 'mandelbrot'">
          <MandelbrotApplet />
        </template>
        <template v-else-if="activeSection.applet === 'julia'">
          <JuliaPlaygroundApplet />
        </template>
        <template v-else-if="activeSection.applet === 'mandelbulb'">
          <MandelbulbApplet />
        </template>
      </div>
    </Transition>
  </AppShell>
</template>

<style>
.section-wrapper {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

.section-enter-active,
.section-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.section-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.section-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
