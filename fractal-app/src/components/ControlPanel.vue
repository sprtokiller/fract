<script setup lang="ts">
</script>

<template>
  <div class="control-panel">
    <slot />
  </div>
</template>

<style scoped>
.control-panel {
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
</style>
