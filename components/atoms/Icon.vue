<script setup lang="ts">
// İkon: sayfadaki tek SVG sprite'a (<AtomsIconSprite>, app.vue) <use> ile başvurur.
// Her ikon için yolları tekrar basmak yerine başvuru kullanmak HTML'i ~190 KB küçülttü.
import type { IconName } from '~/types/ui'

const props = withDefaults(defineProps<{ name: IconName; size?: number; strokeWidth?: number; label?: string }>(), {
  size: 20,
  strokeWidth: 1.8,
  label: undefined
})
</script>

<template>
  <svg
    :width="props.size" :height="props.size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    :stroke-width="props.strokeWidth" stroke-linecap="round" stroke-linejoin="round"
    :role="props.label ? 'img' : undefined" :aria-label="props.label" :aria-hidden="props.label ? undefined : 'true'"
    class="icon"
  ><use :href="`#i-${props.name}`" /></svg>
</template>

<style scoped>
.icon { flex: none; display: inline-block; vertical-align: middle; }
</style>
