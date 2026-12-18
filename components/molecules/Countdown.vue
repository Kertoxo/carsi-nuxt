<script setup lang="ts">
// Kampanya bitişine geri sayım. SSR'da sabit metin, tarayıcıda canlı (hidrasyon uyuşmazlığı olmasın diye)
const props = defineProps<{ until: string; label?: string }>()
const now = ref<number | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))
const parts = computed(() => {
  if (now.value === null) return null
  const ms = Math.max(0, new Date(props.until).getTime() - now.value)
  const s = Math.floor(ms / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
})
const pad = (n: number): string => String(n).padStart(2, '0')
</script>

<template>
  <span class="cd" :aria-label="label ?? 'Kalan süre'">
    <AtomsIcon name="clock" :size="14" />
    <template v-if="parts">
      <template v-if="parts.d > 0"><b>{{ parts.d }}</b>g </template><b>{{ pad(parts.h) }}</b>:<b>{{ pad(parts.m) }}</b>:<b>{{ pad(parts.s) }}</b>
    </template>
    <template v-else>{{ formatDate(until) }} sona eriyor</template>
  </span>
</template>

<style scoped>
.cd { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-variant-numeric: tabular-nums; }
.cd b { font-weight: 700; }
</style>
