<script setup lang="ts">
// En az / en çok fiyat aralığı
const props = defineProps<{ min: number | null; max: number | null; bounds: { min: number; max: number } }>()
const emit = defineEmits<{ apply: [range: { min: number | null; max: number | null }] }>()
const lo = ref(props.min != null ? String(props.min) : '')
const hi = ref(props.max != null ? String(props.max) : '')
watch(() => [props.min, props.max], () => {
  lo.value = props.min != null ? String(props.min) : ''
  hi.value = props.max != null ? String(props.max) : ''
})
const toNum = (s: string): number | null => (s.trim() === '' || Number.isNaN(Number(s)) ? null : Math.max(0, Number(s)))
</script>

<template>
  <section class="pr">
    <h3 class="pr__title">Fiyat</h3>
    <div class="pr__row">
      <AtomsInput v-model="lo" inputmode="numeric" :placeholder="`En az (${bounds.min})`" aria-label="En az fiyat" />
      <span aria-hidden="true">–</span>
      <AtomsInput v-model="hi" inputmode="numeric" :placeholder="`En çok (${bounds.max})`" aria-label="En çok fiyat" @enter="emit('apply', { min: toNum(lo), max: toNum(hi) })" />
      <AtomsIconButton label="Fiyat aralığını uygula" @click="emit('apply', { min: toNum(lo), max: toNum(hi) })"><AtomsIcon name="search" :size="18" /></AtomsIconButton>
    </div>
  </section>
</template>

<style scoped>
.pr { padding: 12px 0; border-bottom: 1px solid var(--c-border); }
.pr__title { font-size: 15px; margin: 4px 0 10px; }
.pr__row { display: flex; align-items: center; gap: 6px; }
.pr__row :deep(.input) { height: 36px; padding: 0 8px; font-size: 13px; }
</style>
