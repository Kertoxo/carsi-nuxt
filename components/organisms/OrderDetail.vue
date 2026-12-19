<script setup lang="ts">
import type { Order } from '~/types/user'
// Sipariş ayrıntısı: durum, ürünler, teslimat adresi, ödeme ve tutar kırılımı. İptal isteği emit edilir.
const props = withDefaults(defineProps<{ order: Order; cancelling?: boolean; showCancel?: boolean }>(), { cancelling: false, showCancel: true })
const emit = defineEmits<{ cancel: [] }>()
const confirmOpen = ref(false)
const canCancel = computed(() => props.showCancel && props.order.status === 'Hazırlanıyor')
</script>

<template>
  <div class="od">
    <header class="od__head">
      <div>
        <p class="od__no">Sipariş No: <b>{{ order.number }}</b></p>
        <p class="od__date">{{ formatDate(order.createdAt) }} · {{ order.lines.length }} ürün · Kargo takip: {{ order.trackingNumber }}</p>
      </div>
      <AtomsButton v-if="canCancel" variant="ghost" size="sm" @click="confirmOpen = true">Siparişi İptal Et</AtomsButton>
    </header>
    <OrganismsOrderTimeline :status="order.status" :history="order.history" />
    <ul class="od__lines">
      <li v-for="l in order.lines" :key="`${l.productId}${JSON.stringify(l.variant)}`">
        <NuxtLink :to="productPath({ id: l.productId, slug: 'urun' })"><AtomsImg :src="l.image" :alt="l.name" :width="72" :height="72" /></NuxtLink>
        <div>
          <p><b>{{ l.brandName }}</b> {{ l.name }}</p>
          <p class="od__var">{{ [...Object.entries(l.variant).map(([k, v]) => `${k}: ${v}`), `Adet: ${l.quantity}`].join(' · ') }}</p>
        </div>
        <AtomsPrice :value="l.lineTotal" />
      </li>
    </ul>
    <div class="od__info">
      <section>
        <h3>Teslimat Adresi</h3>
        <p><b>{{ order.address.firstName }} {{ order.address.lastName }}</b> · {{ order.address.phone }}</p>
        <p>{{ order.address.line }}, {{ order.address.neighborhood }}, {{ order.address.district }}/{{ order.address.city }}</p>
        <p>Kargo: {{ order.shippingName }}</p>
      </section>
      <section>
        <h3>Ödeme Bilgileri</h3>
        <p>Kart: **** **** **** {{ order.payment.cardLast4 }} · {{ order.payment.installments === 1 ? 'Tek Çekim' : `${order.payment.installments} Taksit` }}</p>
        <dl class="od__sum">
          <div><dt>Ürünler</dt><dd>{{ formatPrice(order.subtotal + order.campaignSavings) }}</dd></div>
          <div v-if="order.campaignSavings"><dt>Kampanya indirimi</dt><dd>−{{ formatPrice(order.campaignSavings) }}</dd></div>
          <div v-if="order.couponDiscount"><dt>Kupon ({{ order.couponCode }})</dt><dd>−{{ formatPrice(order.couponDiscount) }}</dd></div>
          <div><dt>Kargo</dt><dd>{{ order.shippingFee ? formatPrice(order.shippingFee) : 'Bedava' }}</dd></div>
          <div class="od__total"><dt>Toplam</dt><dd>{{ formatPrice(order.total) }}</dd></div>
        </dl>
      </section>
    </div>
    <MoleculesDialog :open="confirmOpen" title="Siparişi iptal et" width="420px" @close="confirmOpen = false">
      <p>{{ order.number }} numaralı siparişi iptal etmek istediğine emin misin? Tutar kartına iade edilir.</p>
      <div class="od__btns">
        <AtomsButton variant="ghost" @click="confirmOpen = false">Vazgeç</AtomsButton>
        <AtomsButton :loading="cancelling" @click="emit('cancel'); confirmOpen = false">İptal Et</AtomsButton>
      </div>
    </MoleculesDialog>
  </div>
</template>

<style scoped>
.od { display: flex; flex-direction: column; gap: 20px; }
.od__head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.od__head p { margin: 0; }
.od__date { font-size: 13px; color: var(--c-text-2); margin-top: 4px !important; }
.od__lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.od__lines li { display: grid; grid-template-columns: 72px 1fr auto; gap: 12px; align-items: center; padding-bottom: 10px; border-bottom: 1px solid var(--c-border); }
.od__lines p { margin: 0; font-size: 14px; }
.od__var { color: var(--c-text-2); font-size: 12px !important; margin-top: 4px !important; }
.od__info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.od__info h3 { margin: 0 0 8px; font-size: 15px; }
.od__info p { margin: 0 0 4px; font-size: 14px; color: var(--c-text-2); }
.od__sum { margin: 8px 0 0; font-size: 14px; }
.od__sum div { display: flex; justify-content: space-between; padding: 3px 0; }
.od__sum dd { margin: 0; }
.od__total { font-weight: 700; border-top: 1px solid var(--c-border); margin-top: 4px; padding-top: 6px !important; color: var(--c-primary-text); }
.od__btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
@media (max-width: 640px) { .od__info { grid-template-columns: 1fr; } .od__head { flex-direction: column; } }
</style>
