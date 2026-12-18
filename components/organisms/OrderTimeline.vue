<script setup lang="ts">
import type { OrderStatus, OrderStatusEvent } from '~/types/user'
// Sipariş durum çizgisi: Hazırlanıyor → Kargoya Verildi → Teslim Edildi (iptalde tek adım)
const props = defineProps<{ status: OrderStatus; history: OrderStatusEvent[] }>()
const FLOW: OrderStatus[] = ['Hazırlanıyor', 'Kargoya Verildi', 'Teslim Edildi']
const steps = computed(() => {
  if (props.status === 'İptal Edildi') return [...props.history.map((h) => ({ status: h.status, at: h.at, done: true }))]
  const idx = FLOW.indexOf(props.status)
  return FLOW.map((s, i) => ({ status: s, at: props.history.find((h) => h.status === s)?.at ?? null, done: i <= idx }))
})
</script>

<template>
  <ol class="ot" :class="{ 'ot--cancel': status === 'İptal Edildi' }">
    <li v-for="s in steps" :key="s.status" class="ot__step" :class="{ 'ot__step--done': s.done }">
      <span class="ot__dot"><AtomsIcon v-if="s.done" :name="s.status === 'İptal Edildi' ? 'close' : 'check'" :size="14" /></span>
      <span class="ot__label">{{ s.status }}</span>
      <time v-if="s.at" class="ot__at" :datetime="s.at">{{ formatDate(s.at) }}</time>
    </li>
  </ol>
</template>

<style scoped>
.ot { list-style: none; margin: 0; padding: 0; display: flex; }
.ot__step { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; position: relative; text-align: center; font-size: 13px; color: var(--c-text-2); }
.ot__step + .ot__step::before { content: ''; position: absolute; top: 13px; right: 50%; width: 100%; height: 2px; background: var(--c-border); z-index: 0; }
.ot__step--done + .ot__step--done::before { background: #087a3b; }
.ot__dot { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--c-border); background: var(--c-surface); display: grid; place-items: center; z-index: 1; }
.ot__step--done .ot__dot { background: #087a3b; border-color: var(--c-success-text); color: #fff; }
.ot--cancel .ot__step--done:last-child .ot__dot { background: var(--c-danger); border-color: var(--c-danger); }
.ot__step--done .ot__label { color: var(--c-text); font-weight: 600; }
.ot__at { font-size: 11px; }
</style>
