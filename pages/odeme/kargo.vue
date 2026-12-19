<script setup lang="ts">
// Adım 2: kargo seçeneği. Seçim sepet store'una yazılır ve fiyat teklifi sunucudan yeniden alınır.
import type { ShippingOption } from '~/types/catalog'
import type { ApiResponse } from '~/types/api'
const checkout = useCheckoutStore()
if (import.meta.client && !checkout.addressId) await navigateTo('/odeme/adres', { replace: true })
const config = useRuntimeConfig()
const { data: options, status, error, refresh: reload } = await useFetch<ApiResponse<ShippingOption[]>, unknown, string, 'get', ApiResponse<ShippingOption[]>, ShippingOption[]>('/shipping-options', {
  baseURL: config.public.apiBase, key: 'shipping-options', transform: (r) => r.data
})
const { cart, quote, refresh } = useCart()
async function pick(id: string): Promise<void> {
  cart.shippingId = id
  await refresh()
}
function eta(o: ShippingOption): string {
  const f = (n: number): string => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) }
  return o.etaDays[0] === o.etaDays[1] ? f(o.etaDays[0]) : `${f(o.etaDays[0])} – ${f(o.etaDays[1])}`
}
function priceText(o: ShippingOption): string {
  if (o.price === 0) return 'Ücretsiz'
  if (o.freeOver !== null && (quote.value?.subtotal ?? 0) - (quote.value?.couponDiscount ?? 0) >= o.freeOver) return 'Bedava'
  return formatPrice(o.price)
}
useSeoMeta({ title: 'Kargo Seçimi', description: 'Teslimat seçeneğini belirle.', robots: 'noindex' })
</script>

<template>
  <section class="step">
    <h1>Kargo Seçimi</h1>
    <div v-if="status === 'pending'" class="step__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="error" icon="alert" title="Kargo seçenekleri yüklenemedi">
      <AtomsButton @click="reload()">Tekrar dene</AtomsButton>
    </MoleculesEmptyState>
    <div v-else class="step__list" role="radiogroup" aria-label="Kargo seçenekleri">
      <MoleculesOptionCard
        v-for="o in options ?? []" :key="o.id" name="kargo" :value="o.id" :title="o.name" :selected="cart.shippingId === o.id"
        :description="`${o.description} · Tahmini teslim: ${eta(o)}`" :aside="priceText(o)" @select="pick(o.id)"
      />
    </div>
  </section>
</template>

<style scoped>
.step { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 20px; background: var(--c-surface); }
.step h1 { font-size: 20px; margin: 0 0 16px; }
.step__list { display: flex; flex-direction: column; gap: 10px; }
.step__load { display: grid; place-items: center; padding: 32px; }
</style>
