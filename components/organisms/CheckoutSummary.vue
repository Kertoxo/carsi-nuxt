<script setup lang="ts">
import type { Quote } from '~/types/api'
// Sipariş özeti kutusu (sepet ve ödeme adımları). Tutarlar sunucunun hesapladığı tekliften gelir.
withDefaults(defineProps<{ quote: Quote | null; loading?: boolean; cta: string; ctaDisabled?: boolean; ctaLoading?: boolean }>(), { loading: false, ctaDisabled: false, ctaLoading: false })
const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <aside class="cs" aria-label="Sipariş özeti">
    <h2 class="cs__title">Sipariş Özeti</h2>
    <template v-if="quote">
      <dl class="cs__rows">
        <div><dt>Ürünün Toplamı</dt><dd>{{ formatPrice(quote.subtotal + quote.campaignSavings) }}</dd></div>
        <div v-if="quote.campaignSavings > 0" class="cs__save"><dt>Kampanya İndirimi</dt><dd>-{{ formatPrice(quote.campaignSavings) }}</dd></div>
        <div v-if="quote.couponDiscount > 0" class="cs__save"><dt>Kupon ({{ quote.coupon?.code }})</dt><dd>-{{ formatPrice(quote.couponDiscount) }}</dd></div>
        <div><dt>Kargo Toplam</dt><dd>{{ quote.shippingFee === 0 ? 'Bedava' : formatPrice(quote.shippingFee) }}</dd></div>
      </dl>
      <p v-if="quote.freeShippingRemaining > 0 && quote.shippingFee > 0" class="cs__free">
        <AtomsIcon name="truck" :size="16" /> Kargo bedava için <b>{{ formatPrice(quote.freeShippingRemaining) }}</b> daha ekle
      </p>
      <div class="cs__total"><span>Toplam</span><AtomsPrice :value="quote.total" size="lg" /></div>
      <slot />
    </template>
    <template v-else>
      <AtomsSkeleton v-for="i in 4" :key="i" height="18px" style="margin: 10px 0" />
    </template>
    <AtomsButton v-if="cta" block size="lg" :disabled="ctaDisabled || loading || !quote" :loading="ctaLoading" @click="emit('submit')">{{ cta }}</AtomsButton>
    <p class="cs__secure"><AtomsIcon name="lock" :size="13" /> Fiyatlar sunucuda doğrulanır</p>
  </aside>
</template>

<style scoped>
.cs { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 18px; background: var(--c-surface); display: flex; flex-direction: column; gap: 12px; position: sticky; top: 16px; }
.cs__title { font-size: 18px; margin: 0; }
.cs__rows { margin: 0; display: flex; flex-direction: column; gap: 8px; }
.cs__rows div { display: flex; justify-content: space-between; font-size: 14px; }
.cs__rows dt { color: var(--c-text-2); }
.cs__rows dd { margin: 0; font-weight: 600; }
.cs__save dd { color: var(--c-success-text); }
.cs__free { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 12px; background: var(--c-primary-soft); color: var(--c-primary-text); padding: 8px 10px; border-radius: var(--radius); }
.cs__total { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--c-border); padding-top: 12px; font-weight: 700; }
.cs__secure { margin: 0; text-align: center; font-size: 12px; color: var(--c-muted); display: flex; justify-content: center; align-items: center; gap: 4px; }
</style>
