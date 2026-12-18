<script setup lang="ts">
const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ change: [page: number] }>()
// 1 … 4 5 [6] 7 8 … 20
const pages = computed<(number | '…')[]>(() => {
  const { page, totalPages: n } = props
  const out: (number | '…')[] = []
  for (let i = 1; i <= n; i++) {
    if (i === 1 || i === n || Math.abs(i - page) <= 2) out.push(i)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
})
</script>

<template>
  <nav v-if="totalPages > 1" class="pg" aria-label="Sayfalar">
    <button type="button" class="pg__btn" :disabled="page <= 1" aria-label="Önceki sayfa" @click="emit('change', page - 1)"><AtomsIcon name="chevron-left" :size="16" /></button>
    <template v-for="(p, i) in pages" :key="i">
      <span v-if="p === '…'" class="pg__gap">…</span>
      <button v-else type="button" class="pg__btn" :class="{ 'pg__btn--on': p === page }" :aria-current="p === page ? 'page' : undefined" @click="emit('change', p)">{{ p }}</button>
    </template>
    <button type="button" class="pg__btn" :disabled="page >= totalPages" aria-label="Sonraki sayfa" @click="emit('change', page + 1)"><AtomsIcon name="chevron-right" :size="16" /></button>
  </nav>
</template>

<style scoped>
.pg { display: flex; justify-content: center; align-items: center; gap: 6px; padding: 24px 0; }
.pg__btn { min-width: 36px; height: 36px; padding: 0 8px; border: 1px solid var(--c-border); background: var(--c-surface); border-radius: var(--radius); cursor: pointer; font: inherit; display: grid; place-items: center; }
.pg__btn:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary-text); }
.pg__btn--on { background: var(--c-primary); border-color: var(--c-primary); color: #fff; font-weight: 600; }
.pg__btn--on:hover:not(:disabled) { color: #fff; }
.pg__btn:disabled { opacity: .4; cursor: not-allowed; }
.pg__gap { color: var(--c-muted); }
</style>
