<script setup lang="ts">
defineProps<{ html: string }>();
</script>

<template>
  <div class="formula-block" v-html="html" />
</template>

<style scoped>
.formula-block {
  display: inline-block;
  font-family: 'Courier New', Courier, monospace;
  font-size: 1.1rem;
  background: var(--color-panel-soft);
  border-left: 3px solid var(--color-blue-800);
  color: var(--color-blue-900);
  padding: 0.5rem 1rem;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  margin: 0.5rem 0;
}
</style>
