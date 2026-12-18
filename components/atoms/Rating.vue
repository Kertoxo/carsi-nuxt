<script setup lang="ts">
// Yıldız gösterimi. interactive=true ise tıklanarak puan seçilir (yorum formu).
const props = withDefaults(defineProps<{ value: number; size?: number; interactive?: boolean }>(), { size: 14, interactive: false })
const emit = defineEmits<{ select: [value: number] }>()
const fill = (i: number): number => Math.max(0, Math.min(1, props.value - (i - 1))) * 100
</script>

<template>
  <span class="rating" :role="interactive ? 'radiogroup' : 'img'" :aria-label="interactive ? 'Puan seçin' : `5 üzerinden ${value.toLocaleString('tr-TR')} puan`">
    <component
      :is="interactive ? 'button' : 'span'"
      v-for="i in 5" :key="i" class="rating__star" :type="interactive ? 'button' : undefined"
      :aria-label="interactive ? `${i} yıldız` : undefined" :role="interactive ? 'radio' : undefined" :aria-checked="interactive ? value === i : undefined"
      :style="{ width: `${size}px`, height: `${size}px` }" @click="interactive && emit('select', i)"
    >
      <svg viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true">
        <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="#e0e0e0" />
      </svg>
      <span class="rating__fill" :style="{ width: `${fill(i)}%` }">
        <svg viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true">
          <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="var(--c-star)" />
        </svg>
      </span>
    </component>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; gap: 1px; vertical-align: middle; }
.rating__star { position: relative; display: inline-block; padding: 0; border: 0; background: none; }
button.rating__star { cursor: pointer; }
.rating__fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; }
</style>
