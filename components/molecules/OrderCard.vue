<script setup lang="ts">
import type { Order } from '~/types/user'
// Sipariş listesi satırı: tarih, özet, durum rozeti, ürün küçük resimleri
const props = defineProps<{ order: Order }>()
const tone = computed(() => ({ 'Hazırlanıyor': 'orange', 'Kargoya Verildi': 'blue', 'Teslim Edildi': 'green', 'İptal Edildi': 'red' } as const)[props.order.status])
</script>

<template>
  <NuxtLink :to="`/hesabim/siparislerim/${order.id}`" class="oc">
    <div class="oc__thumbs">
      <AtomsImg v-for="l in order.lines.slice(0, 3)" :key="`${l.productId}${JSON.stringify(l.variant)}`" :src="l.image" :alt="''" :width="56" :height="56" />
      <span v-if="order.lines.length > 3" class="oc__more">+{{ order.lines.length - 3 }}</span>
    </div>
    <dl class="oc__meta">
      <div><dt>Sipariş Tarihi</dt><dd>{{ formatDate(order.createdAt) }}</dd></div>
      <div><dt>Sipariş No</dt><dd>{{ order.number }}</dd></div>
      <div><dt>Tutar</dt><dd class="oc__total">{{ formatPrice(order.total) }}</dd></div>
    </dl>
    <AtomsBadge :tone="tone" size="md">{{ order.status }}</AtomsBadge>
    <AtomsIcon name="chevron-right" :size="18" class="oc__go" />
  </NuxtLink>
</template>

<style scoped>
.oc { display: grid; grid-template-columns: auto 1fr auto auto; gap: 16px; align-items: center; padding: 14px; border: 1px solid var(--c-border); border-radius: var(--radius-lg); color: var(--c-text); }
.oc:hover { border-color: var(--c-primary); }
.oc__thumbs { display: flex; gap: 4px; align-items: center; }
.oc__thumbs > * { width: 56px; }
.oc__more { font-size: 12px; color: var(--c-text-2); width: auto !important; }
.oc__meta { display: flex; gap: 24px; margin: 0; font-size: 13px; flex-wrap: wrap; }
.oc__meta dt { color: var(--c-text-2); }
.oc__meta dd { margin: 2px 0 0; font-weight: 600; }
.oc__total { color: var(--c-primary-text); }
.oc__go { color: var(--c-muted); }
@media (max-width: 640px) { .oc { grid-template-columns: 1fr auto; } .oc__thumbs { grid-column: 1 / -1; } .oc__go { display: none; } }
</style>
