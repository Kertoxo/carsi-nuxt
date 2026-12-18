<script setup lang="ts">
import type { WheelSlice } from '~/types/catalog'
// Şans çarkı çizimi (SVG). Sonucu sunucu belirler; bileşen yalnızca verilen dilime dönme animasyonunu oynatır.
const props = defineProps<{ slices: WheelSlice[]; target: number | null }>()
const emit = defineEmits<{ done: [] }>()
const R = 160
const n = computed(() => props.slices.length)
const step = computed(() => 360 / Math.max(1, n.value))
function point(deg: number, r: number): string {
  const rad = ((deg - 90) * Math.PI) / 180
  return `${(R + r * Math.cos(rad)).toFixed(2)} ${(R + r * Math.sin(rad)).toFixed(2)}`
}
const paths = computed(() => props.slices.map((s, i) => {
  const a0 = i * step.value
  const a1 = a0 + step.value
  return { s, d: `M ${R} ${R} L ${point(a0, R)} A ${R} ${R} 0 0 1 ${point(a1, R)} Z`, mid: a0 + step.value / 2 }
}))
const rotation = ref(0)
const reduce = ref(false)
onMounted(() => { reduce.value = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false })
watch(() => props.target, (i) => {
  if (i === null) return
  // Dilimin ortası üstteki oka gelsin: en az 5 tam tur + hedef açı (dilim içinde küçük rastgele sapma)
  const jitter = (Math.random() - 0.5) * step.value * 0.6
  const goal = 360 - (i * step.value + step.value / 2) + jitter
  const base = rotation.value - (rotation.value % 360)
  rotation.value = base + 360 * 5 + goal
  if (reduce.value) setTimeout(() => emit('done'), 50)
})
</script>

<template>
  <div class="sw">
    <span class="sw__pointer" aria-hidden="true" />
    <svg :viewBox="`0 0 ${R * 2} ${R * 2}`" class="sw__wheel" :class="{ 'sw__wheel--reduce': reduce }" :style="{ transform: `rotate(${rotation}deg)` }" role="img" :aria-label="`${n} dilimli şans çarkı`" @transitionend="emit('done')">
      <g v-for="p in paths" :key="p.s.id">
        <path :d="p.d" :fill="p.s.color" stroke="#fff" stroke-width="2" />
        <g :transform="`rotate(${p.mid} ${R} ${R})`">
          <text :x="R" :y="R * 0.32" text-anchor="middle" :fill="p.s.text ?? '#fff'" font-weight="700" font-size="20">{{ p.s.label }}</text>
          <text :x="R" :y="R * 0.32 + 18" text-anchor="middle" :fill="p.s.text ?? '#fff'" font-size="11">{{ p.s.sub }}</text>
        </g>
      </g>
      <circle :cx="R" :cy="R" r="26" fill="#fff" stroke="#f27a1a" stroke-width="4" />
      <text :x="R" :y="R + 5" text-anchor="middle" font-weight="700" font-size="13" fill="#f27a1a">çarşı</text>
    </svg>
  </div>
</template>

<style scoped>
.sw { position: relative; width: min(340px, 86vw); aspect-ratio: 1; margin: 0 auto; }
.sw__wheel { width: 100%; height: 100%; border-radius: 50%; box-shadow: 0 0 0 8px var(--c-primary), 0 12px 30px rgba(0,0,0,.2); transition: transform 4.6s cubic-bezier(.12, .7, .1, 1); }
.sw__wheel--reduce { transition: none; }
.sw__pointer { position: absolute; top: -14px; left: 50%; transform: translateX(-50%); z-index: 1; width: 0; height: 0; border-left: 16px solid transparent; border-right: 16px solid transparent; border-top: 30px solid var(--c-text); filter: drop-shadow(0 2px 2px rgba(0,0,0,.3)); }
</style>
