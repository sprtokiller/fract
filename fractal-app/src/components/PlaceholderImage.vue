<script setup lang="ts">
defineProps<{ label: string; description?: string }>();
</script>

<template>
  <div class="placeholder">
    <div class="placeholder-inner">
      <svg class="placeholder-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="40" height="40" rx="8" fill="var(--color-blue-100)" stroke="var(--color-blue-700)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <circle cx="24" cy="20" r="6" fill="none" stroke="var(--color-blue-700)" stroke-width="1.5"/>
        <path d="M8 36 L18 24 L26 30 L34 20 L44 32" stroke="var(--color-green-800)" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <p class="placeholder-label">{{ label }}</p>
      <p v-if="description" class="placeholder-desc">{{ description }}</p>
    </div>
  </div>
</template>

<style scoped>
.placeholder {
  width: 100%;
  height: 100%;
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-panel-soft);
  border: 1.5px dashed var(--color-blue-700);
  border-radius: var(--radius-md);
  padding: 1.5rem;
}
.placeholder-inner {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.placeholder-icon {
  width: 48px;
  height: 48px;
  opacity: 0.6;
}
.placeholder-label {
  font-size: 0.8rem;
  color: var(--color-muted);
  font-style: italic;
  max-width: 220px;
}
.placeholder-desc {
  font-size: 0.72rem;
  color: var(--color-blue-700);
}
</style>
