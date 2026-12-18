<script setup lang="ts">
// Sipariş onayı (CSR): Firestore'dan siparişi okur; başkasının siparişi ya da yoksa 404 gösterir.
import type { Order } from '~/types/user'
definePageMeta({ middleware: ['auth'] })
const route = useRoute()
const account = useAccountStore()
const order = ref<Order | null>(null)
const state = ref<'loading' | 'ok' | 'missing'>('loading')
onMounted(async () => {
  try {
    order.value = await account.getOrder(String(route.params.id))
    state.value = order.value ? 'ok' : 'missing'
  } catch { state.value = 'missing' }
})
useSeoMeta({ title: 'Siparişin Alındı', description: 'Sipariş onayı.', robots: 'noindex, nofollow' })
</script>

<template>
  <div class="container so">
    <div v-if="state === 'loading'" class="so__load"><AtomsSpinner :size="28" /></div>
    <MoleculesEmptyState v-else-if="state === 'missing'" icon="alert" title="Sipariş bulunamadı" text="Bu sipariş sana ait değil ya da silinmiş olabilir.">
      <AtomsButton to="/hesabim/siparislerim">Siparişlerime Git</AtomsButton>
    </MoleculesEmptyState>
    <template v-else-if="order">
      <div class="so__hero">
        <span class="so__check"><AtomsIcon name="check" :size="34" /></span>
        <h1>Siparişin alındı, teşekkürler!</h1>
        <p>Sipariş özetin ve kargo bilgilerin aşağıda. Siparişini <NuxtLink to="/hesabim/siparislerim">Siparişlerim</NuxtLink> sayfasından takip edebilirsin.</p>
      </div>
      <div class="so__card"><OrganismsOrderDetail :order="order" :show-cancel="false" /></div>
      <div class="so__btns">
        <AtomsButton variant="ghost" :to="`/hesabim/siparislerim/${order.id}`">Sipariş Detayı</AtomsButton>
        <AtomsButton to="/">Alışverişe Devam Et</AtomsButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.so { max-width: 860px; padding: 24px 16px 40px; }
.so__load { display: grid; place-items: center; padding: 64px; }
.so__hero { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 24px; }
.so__check { width: 64px; height: 64px; border-radius: 50%; background: #087a3b; color: #fff; display: grid; place-items: center; }
.so__hero h1 { margin: 8px 0 0; font-size: 24px; }
.so__hero p { margin: 0; color: var(--c-text-2); }
.so__hero a { color: var(--c-primary-text); }
.so__card { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 20px; }
.so__btns { display: flex; justify-content: center; gap: 12px; margin-top: 20px; }
</style>
