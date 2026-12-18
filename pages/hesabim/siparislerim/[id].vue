<script setup lang="ts">
// Sipariş detayı: durum çizgisi + iptal (Express /orders/:id/cancel, transaction ile)
import type { Order } from '~/types/user'
const route = useRoute()
const account = useAccountStore()
const auth = useAuthStore()
const toast = useToast()
const order = ref<Order | null>(null)
const state = ref<'loading' | 'ok' | 'missing'>('loading')
const cancelling = ref(false)
onMounted(async () => {
  try {
    order.value = await account.getOrder(String(route.params.id))
    state.value = order.value ? 'ok' : 'missing'
  } catch { state.value = 'missing' }
})
async function cancel(): Promise<void> {
  if (!order.value) return
  cancelling.value = true
  try {
    const o = await useApi().request<Order>(`/orders/${order.value.id}/cancel`, { method: 'POST', token: await auth.idToken() })
    order.value = o
    account.replaceOrder(o)
    toast.success('Siparişin iptal edildi')
  } catch (e) { toast.error(apiErrorMessage(e, 'Sipariş iptal edilemedi')) } finally { cancelling.value = false }
}
useSeoMeta({ title: () => (order.value ? `Sipariş ${order.value.number}` : 'Sipariş Detayı'), robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head">
      <h1>Sipariş Detayı</h1>
      <AtomsButton variant="link" size="sm" to="/hesabim/siparislerim"><AtomsIcon name="chevron-left" :size="16" />Siparişlerim</AtomsButton>
    </div>
    <div v-if="state === 'loading'" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="state === 'missing'" icon="alert" title="Sipariş bulunamadı" />
    <OrganismsOrderDetail v-else-if="order" :order="order" :cancelling="cancelling" @cancel="cancel" />
  </section>
</template>
