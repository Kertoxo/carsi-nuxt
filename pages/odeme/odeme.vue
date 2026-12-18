<script setup lang="ts">
// Adım 3: kart bilgisi → POST /api/orders. Sunucu fiyatı yeniden hesaplar; istemci yalnızca beklediği toplamı yollar.
import type { Order } from '~/types/user'
import type { PaymentInput } from '~/types/user'
const checkout = useCheckoutStore()
if (import.meta.client && !checkout.addressId) await navigateTo('/odeme/adres', { replace: true })
const { cart, quote, refresh } = useCart()
const auth = useAuthStore()
const account = useAccountStore()
const toast = useToast()
const error = ref<string | null>(null)

async function pay(p: PaymentInput): Promise<void> {
  const address = account.addresses.find((a) => a.id === checkout.addressId)
  if (!address || !quote.value) { await navigateTo('/odeme/adres'); return }
  error.value = null
  checkout.placing = true
  try {
    const { id: _id, ...addr } = address
    const order = await useApi().request<Order>('/orders', {
      method: 'POST',
      token: await auth.idToken(),
      body: {
        items: cart.items.map(({ productId, quantity, variant }) => ({ productId, quantity, variant })),
        couponCode: cart.couponCode ?? undefined,
        shippingId: cart.shippingId,
        expectedTotal: quote.value.total,
        address: addr,
        payment: { cardLast4: p.cardNumber.replace(/\D/g, '').slice(-4), installments: p.installments }
      }
    })
    account.replaceOrder(order)
    await cart.clear()
    checkout.reset()
    await navigateTo(`/siparis-onay/${order.id}`, { replace: true })
  } catch (e) {
    const code = apiErrorCode(e)
    error.value = apiErrorMessage(e, 'Sipariş oluşturulamadı')
    if (code === 'PRICE_CHANGED' || code === 'OUT_OF_STOCK') await refresh()
    toast.error(error.value)
  } finally {
    checkout.placing = false
  }
}
useSeoMeta({ title: 'Ödeme Bilgileri', description: 'Kart bilgilerini gir ve siparişini tamamla.', robots: 'noindex' })
</script>

<template>
  <section class="step">
    <h1>Ödeme Bilgileri</h1>
    <p v-if="error" class="step__err" role="alert"><AtomsIcon name="alert" :size="16" />{{ error }}</p>
    <OrganismsPaymentForm :total="quote?.total ?? 0" :loading="checkout.placing" :disabled="!quote" @submit="pay" />
  </section>
</template>

<style scoped>
.step { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 20px; background: var(--c-surface); }
.step h1 { font-size: 20px; margin: 0 0 16px; }
.step__err { margin: 0 0 14px; padding: 10px 14px; border-radius: var(--radius); background: var(--c-danger-soft); color: var(--c-danger); display: flex; gap: 8px; align-items: center; }
</style>
