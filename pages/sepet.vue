<script setup lang="ts">
// Sepet (CSR): satırlar, kupon, sunucunun hesapladığı özet. Fiyatlar her değişiklikte /cart/quote ile yeniden alınır.
const { cart, quote, loading, refresh, setQuantity, remove, applyCoupon } = useCart()
const { user } = useAuth()
const ui = useUiStore()
const couponError = ref<string | null>(null)
const couponLoading = ref(false)

onMounted(async () => {
  if (!cart.loaded) await until(() => cart.loaded)
  await refresh()
})
function until(cond: () => boolean): Promise<void> {
  return new Promise((resolve) => { const stop = watch(cond, (v) => { if (v) { stop(); resolve() } }, { immediate: true }) })
}

async function onCoupon(code: string | null): Promise<void> {
  couponError.value = null
  couponLoading.value = true
  try { await applyCoupon(code) } catch (e) { couponError.value = e instanceof Error ? e.message : 'Kupon uygulanamadı' } finally { couponLoading.value = false }
}

const unavailable = computed(() => quote.value?.lines.some((l) => !l.available) ?? false)
function checkout(): void {
  if (!user.value) { ui.openModal('login', { afterLogin: '/odeme/adres' }); return }
  navigateTo('/odeme/adres')
}

useSeoMeta({ title: 'Sepetim', description: 'Sepetindeki ürünler, kampanya indirimleri ve kargo bilgisi.', robots: 'noindex, nofollow' })
</script>

<template>
  <div class="container cart">
    <h1>Sepetim <span v-if="cart.count">({{ cart.count }} Ürün)</span></h1>
    <div v-if="!cart.loaded" class="cart__load"><AtomsSpinner :size="28" /></div>
    <MoleculesEmptyState v-else-if="!cart.items.length" icon="cart" title="Sepetinde ürün bulunmuyor" text="Kampanyalı ürünlere göz atarak alışverişe başlayabilirsin.">
      <AtomsButton to="/">Alışverişe Başla</AtomsButton>
    </MoleculesEmptyState>
    <div v-else class="cart__grid">
      <section class="cart__lines" aria-label="Sepetteki ürünler">
        <p v-if="unavailable" class="cart__warn" role="alert"><AtomsIcon name="alert" :size="16" />Sepetindeki bazı ürünler tükendi. Siparişe devam etmek için bu ürünleri çıkar.</p>
        <template v-if="quote">
          <OrganismsCartLine v-for="(line, i) in quote.lines" :key="`${line.productId}-${JSON.stringify(line.variant)}`" :line="line" @quantity="setQuantity(i, $event)" @remove="remove(i)" />
        </template>
        <div v-else class="cart__load"><AtomsSpinner :size="24" /></div>
      </section>
      <aside class="cart__side">
        <OrganismsCheckoutSummary :quote="quote" :loading="loading" cta="Sepeti Onayla" :cta-disabled="unavailable || !quote" @submit="checkout">
          <MoleculesCouponInput :applied="quote?.coupon?.code ?? null" :error="couponError" :loading="couponLoading" @apply="onCoupon" @remove="onCoupon(null)" />
        </OrganismsCheckoutSummary>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.cart { padding-bottom: 32px; }
.cart h1 { font-size: 22px; margin: 16px 0; }
.cart h1 span { font-weight: 400; color: var(--c-text-2); font-size: 16px; }
.cart__grid { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 24px; align-items: start; }
.cart__lines { display: flex; flex-direction: column; gap: 12px; }
.cart__side { position: sticky; top: 16px; }
.cart__warn { margin: 0; padding: 10px 14px; border-radius: var(--radius); background: var(--c-danger-soft); color: var(--c-danger); display: flex; gap: 8px; align-items: center; font-size: 14px; }
.cart__load { display: grid; place-items: center; padding: 48px; }
@media (max-width: 900px) { .cart__grid { grid-template-columns: 1fr; } .cart__side { position: static; } }
</style>
