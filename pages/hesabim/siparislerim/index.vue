<script setup lang="ts">
// Siparişlerim: durum sekmeleri + sipariş no/ürün adı ile arama (Firestore orders, uid filtresi)
import type { OrderStatus } from '~/types/user'
const account = useAccountStore()
const loaded = ref(false)
const failed = ref(false)
async function load(): Promise<void> {
  failed.value = false
  try { await account.loadOrders() } catch { failed.value = true } finally { loaded.value = true }
}
onMounted(load)
const TABS: { id: OrderStatus | 'hepsi'; label: string }[] = [
  { id: 'hepsi', label: 'Tümü' }, { id: 'Hazırlanıyor', label: 'Hazırlanıyor' }, { id: 'Kargoya Verildi', label: 'Kargoda' },
  { id: 'Teslim Edildi', label: 'Teslim Edildi' }, { id: 'İptal Edildi', label: 'İptal Edilenler' }
]
const tab = ref<OrderStatus | 'hepsi'>('hepsi')
const q = ref('')
const list = computed(() => {
  const term = q.value.trim().toLocaleLowerCase('tr-TR')
  return account.orders.filter((o) => (tab.value === 'hepsi' || o.status === tab.value) &&
    (!term || o.number.toLocaleLowerCase('tr-TR').includes(term) || o.lines.some((l) => `${l.brandName} ${l.name}`.toLocaleLowerCase('tr-TR').includes(term))))
})
useSeoMeta({ title: 'Siparişlerim', robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head">
      <h1>Siparişlerim</h1>
      <label class="ord__search"><span class="sr-only">Siparişlerde ara</span><AtomsInput v-model="q" type="search" placeholder="Ürün adı veya sipariş no" /></label>
    </div>
    <div class="ord__tabs" role="tablist" aria-label="Sipariş durumu">
      <button v-for="t in TABS" :key="t.id" type="button" role="tab" :aria-selected="tab === t.id" class="ord__tab" :class="{ 'ord__tab--on': tab === t.id }" @click="tab = t.id">{{ t.label }}</button>
    </div>
    <div v-if="!loaded" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="failed" icon="alert" title="Siparişler yüklenemedi"><AtomsButton @click="load">Tekrar dene</AtomsButton></MoleculesEmptyState>
    <MoleculesEmptyState v-else-if="!account.orders.length" icon="package" title="Henüz siparişin yok" text="Beğendiğin ürünleri sepete ekleyip ilk siparişini verebilirsin.">
      <AtomsButton to="/">Alışverişe Başla</AtomsButton>
    </MoleculesEmptyState>
    <p v-else-if="!list.length" class="ord__none">Bu filtreye uyan sipariş bulunamadı.</p>
    <div v-else class="ord__list"><MoleculesOrderCard v-for="o in list" :key="o.id" :order="o" /></div>
  </section>
</template>

<style scoped>
.ord__search { width: 260px; }
.ord__tabs { display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; }
.ord__tab { padding: 8px 14px; border: 1px solid var(--c-border); border-radius: 20px; background: var(--c-surface); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
.ord__tab--on { border-color: var(--c-primary); color: var(--c-primary-text); background: var(--c-primary-soft); font-weight: 600; }
.ord__list { display: flex; flex-direction: column; gap: 10px; }
.ord__none { color: var(--c-text-2); }
@media (max-width: 640px) { .ord__search { width: 100%; } }
</style>
