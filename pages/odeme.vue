<script setup lang="ts">
// Ödeme (CSR, iç içe rota): /odeme/adres → /odeme/kargo → /odeme/odeme. Sağda her adımda sipariş özeti.
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'] })
const route = useRoute()
const { quote, loading, refresh } = useCart()
onMounted(refresh)
const isPayment = computed(() => route.path.startsWith('/odeme/odeme'))
const NEXT: Record<string, string> = { '/odeme/adres': '/odeme/kargo', '/odeme/kargo': '/odeme/odeme' }
const checkout = useCheckoutStore()
const toast = useToast()
function next(): void {
  if (route.path === '/odeme/adres' && !checkout.addressId) { toast.error('Lütfen bir teslimat adresi seç'); return }
  const to = NEXT[route.path]
  if (to) navigateTo(to)
}
useSeoMeta({ title: 'Ödeme', description: 'Güvenli ödeme adımları.', robots: 'noindex, nofollow' })
</script>

<template>
  <div class="co">
    <div class="co__main"><NuxtPage /></div>
    <aside class="co__side">
      <OrganismsCheckoutSummary :quote="quote" :loading="loading" :cta="isPayment ? '' : 'Kaydet ve Devam Et'" @submit="next">
        <ul v-if="quote" class="co__items">
          <li v-for="l in quote.lines" :key="`${l.productId}${JSON.stringify(l.variant)}`"><AtomsImg :src="l.image" :alt="''" :width="40" :height="40" /><span>{{ l.quantity }} × {{ l.name }}</span></li>
        </ul>
      </OrganismsCheckoutSummary>
    </aside>
  </div>
</template>

<style scoped>
.co { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 24px; align-items: start; padding: 20px 0 40px; }
.co__side { position: sticky; top: 16px; }
.co__items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--c-text-2); max-height: 180px; overflow: auto; }
.co__items li { display: grid; grid-template-columns: 40px 1fr; gap: 8px; align-items: center; }
@media (max-width: 900px) { .co { grid-template-columns: 1fr; } .co__side { position: static; order: -1; } }
</style>
