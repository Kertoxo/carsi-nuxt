<script setup lang="ts">
defineProps<{ name: string; image: string; to: string }>()
</script>

<template>
  <NuxtLink :to="to" class="cbub">
    <span class="cbub__img"><AtomsImg :src="image" :alt="name" :width="160" :height="160" /></span>
    <span class="cbub__name">{{ name }}</span>
  </NuxtLink>
</template>

<style scoped>
.cbub { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 92px; text-align: center; }
.cbub__img { width: 80px; height: 80px; border-radius: 50%; overflow: hidden; border: 2px solid var(--c-primary); padding: 3px; background: var(--c-surface); }
.cbub__img :deep(.img) { border-radius: 50%; height: 100%; }
.cbub__name { font-size: 12px; line-height: 1.25; }
.cbub:hover .cbub__name { color: var(--c-primary-text); }
</style>
