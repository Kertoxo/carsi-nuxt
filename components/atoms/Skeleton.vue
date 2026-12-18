<script setup lang="ts">
withDefaults(defineProps<{ width?: string; height?: string; radius?: string }>(), { width: '100%', height: '16px', radius: '6px' })
</script>

<template>
  <span class="sk" aria-hidden="true" :style="{ width, height, borderRadius: radius }" />
</template>

<style scoped>
.sk { display: block; background: linear-gradient(90deg, var(--c-bg-2) 25%, var(--c-border) 37%, var(--c-bg-2) 63%); background-size: 400% 100%; animation: sk 1.4s ease infinite; }
@keyframes sk { 0% { background-position: 100% 50%; } 100% { background-position: 0 50%; } }
</style>
