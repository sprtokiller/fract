<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>();
</script>

<template>
  <div class="applet-frame">
    <div class="applet-header">
      <h2 class="applet-title">{{ title }}</h2>
      <p v-if="subtitle" class="applet-subtitle">{{ subtitle }}</p>
    </div>
    <div class="applet-body">
      <div class="applet-visual">
        <slot name="visual" />
      </div>
      <aside class="applet-controls">
        <slot name="controls" />
        <div class="applet-info">
          <slot name="info" />
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.applet-frame {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-panel);
  overflow: hidden;
}

.applet-header {
  padding: 0.75rem 1.25rem;
  background: var(--color-blue-900);
  color: #fff;
  flex-shrink: 0;
}

.applet-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
}

.applet-subtitle {
  font-size: 0.8rem;
  opacity: 0.75;
  margin-top: 0.15rem;
}

.applet-body {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 260px;
  overflow: hidden;
}

@media (max-width: 900px) {
  .applet-body {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr auto;
    overflow-y: auto;
  }
}

.applet-visual {
  position: relative;
  overflow: hidden;
  background: #042b50;
}

.applet-controls {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: var(--color-panel);
  border-left: 1px solid var(--color-blue-100);
  overflow-y: auto;
}

.applet-info {
  margin-top: auto;
  padding: 0.75rem;
  background: var(--color-panel-soft);
  border-top: 1px solid var(--color-blue-100);
  font-size: 0.78rem;
  color: var(--color-muted);
  line-height: 1.5;
}
</style>
