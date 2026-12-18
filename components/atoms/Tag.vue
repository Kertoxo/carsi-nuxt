<script setup lang="ts">
// Seçili filtre etiketi; removable ise çarpı ile kaldırılır
withDefaults(defineProps<{ removable?: boolean; active?: boolean }>(), { removable: false, active: false })
const emit = defineEmits<{ remove: []; click: [] }>()
</script>

<template>
  <span class="tag" :class="{ 'tag--active': active }" @click="emit('click')">
    <slot />
    <button v-if="removable" type="button" class="tag__x" aria-label="Kaldır" @click.stop="emit('remove')">×</button>
  </span>
</template>

<style scoped>
.tag { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid var(--c-border); border-radius: 20px; font-size: 13px; background: var(--c-surface); cursor: default; }
.tag--active { border-color: var(--c-primary); color: var(--c-primary-text); background: var(--c-primary-soft); }
.tag__x { border: 0; background: none; font-size: 16px; line-height: 1; cursor: pointer; color: inherit; padding: 0; }
</style>
