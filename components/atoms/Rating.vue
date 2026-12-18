<script setup lang="ts">
// Yıldız gösterimi. interactive=true ise tıklanarak puan seçilir (yorum formu).
const props = withDefaults(defineProps<{ value: number; size?: number; interactive?: boolean }>(), { size: 14, interactive: false })
const emit = defineEmits<{ select: [value: number] }>()
const fill = (i: number): number => Math.max(0, Math.min(1, props.value - (i - 1))) * 100
</script>

<template>
  <!-- Salt okunur: tek satır metin yıldız + yüzde dolgu (kart başına 10 SVG yerine 1 öğe) -->
  <span
    v-if="!interactive" class="rating rating--ro" role="img" :aria-label="`5 üzerinden ${value.toLocaleString('tr-TR')} puan`"
    :style="{ '--p': `${Math.max(0, Math.min(5, value)) * 20}%`, fontSize: `${size + 2}px` }"
  >★★★★★</span>
  <span v-else class="rating" role="radiogroup" aria-label="Puan seçin">
    <button
      v-for="i in 5" :key="i" type="button" class="rating__star" :aria-label="`${i} yıldız`" role="radio" :aria-checked="value === i"
      :style="{ width: `${size}px`, height: `${size}px` }" @click="emit('select', i)"
    >
      <svg viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" :class="{ on: fill(i) >= 100 }"><use href="#i-star" /></svg>
    </button>
  </span>
</template>

<style scoped>
.rating--ro { display: inline-block; line-height: 1; letter-spacing: 1px; font-family: Arial, sans-serif; background: linear-gradient(90deg, var(--c-star) var(--p), var(--c-border) var(--p)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.rating__star svg { fill: var(--c-border); }
.rating__star svg.on { fill: var(--c-star); }
.rating { display: inline-flex; gap: 1px; vertical-align: middle; }
.rating__star { position: relative; display: inline-block; padding: 0; border: 0; background: none; }
button.rating__star { cursor: pointer; }
.rating__fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; }
</style>
