<script setup lang="ts">
withDefaults(defineProps<{ size?: number; label?: string }>(), { size: 24, label: 'Yükleniyor' })
</script>

<template>
  <span class="spinner" role="status" :style="{ width: `${size}px`, height: `${size}px` }">
    <span class="sr-only">{{ label }}</span>
  </span>
</template>

<style scoped>
.spinner { display: inline-block; border: 3px solid var(--c-primary-soft); border-top-color: var(--c-primary); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
