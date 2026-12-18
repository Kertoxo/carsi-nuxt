<script setup lang="ts">
import type { ProductDetail } from '~/types/catalog'
// Ürün sayfasının sağ sütunu: başlık, puan, fiyat, kampanya, varyant, adet, sepete ekle, favori, satıcı ve teslimat bilgisi
const props = defineProps<{ product: ProductDetail; favorite: boolean; adding: boolean; comparing?: boolean }>()
const emit = defineEmits<{ add: [v: { variant: Record<string, string>; quantity: number }]; favorite: []; reviews: []; compare: [] }>()
const variant = ref<Record<string, string>>({})
const qty = ref(1)
const missing = ref<string[]>([])
const out = computed(() => props.product.stock <= 0)
function add(): void {
  missing.value = props.product.variants.filter((g) => !variant.value[g.name]).map((g) => g.name)
  if (!missing.value.length) emit('add', { variant: variant.value, quantity: qty.value })
}
watch(variant, () => { missing.value = missing.value.filter((m) => !variant.value[m]) }, { deep: true })
const eta = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + (props.product.fastDelivery ? 1 : 3))
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })
})
</script>

<template>
  <div class="bb">
    <h1 class="bb__title"><NuxtLink :to="`/marka/${product.brand.slug}`" class="bb__brand">{{ product.brandName }}</NuxtLink> {{ product.name }}</h1>
    <button type="button" class="bb__rating" @click="emit('reviews')">
      <b>{{ product.rating.toLocaleString('tr-TR') }}</b><AtomsRating :value="product.rating" :size="15" />
      <span>{{ formatCount(product.reviewCount) }} Değerlendirme</span>
    </button>
    <div v-if="product.campaign" class="bb__camp">
      <span><AtomsIcon name="zap" :size="14" /> <b>{{ product.campaign.title }}</b> — %{{ product.campaign.percent }} indirim</span>
      <MoleculesCountdown :until="product.campaign.endsAt" />
    </div>
    <MoleculesProductPrice :price="product.price" :old-price="product.oldPrice" size="xl" layout="row" />
    <p v-if="product.stock > 0 && product.stock <= 10" class="bb__low"><AtomsIcon name="alert" :size="14" />Son {{ product.stock }} ürün!</p>
    <MoleculesVariantSelector v-if="product.variants.length" v-model="variant" :groups="product.variants" :missing="missing" />
    <div class="bb__buy">
      <MoleculesQuantitySelector v-model="qty" :max="Math.max(1, Math.min(10, product.stock))" />
      <AtomsButton size="lg" class="bb__add" :disabled="out" :loading="adding" @click="add">{{ out ? 'Tükendi' : 'Sepete Ekle' }}</AtomsButton>
      <AtomsIconButton :label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" round :active="favorite" class="bb__fav" @click="emit('favorite')">
        <AtomsIcon :name="favorite ? 'heart-fill' : 'heart'" :size="22" />
      </AtomsIconButton>
    </div>
    <button type="button" class="bb__cmp" :aria-pressed="!!comparing" @click="emit('compare')">
      <AtomsIcon :name="comparing ? 'check' : 'grid'" :size="16" />{{ comparing ? 'Karşılaştırma listesinde' : 'Karşılaştır' }}
    </button>
    <ul class="bb__info">
      <li><AtomsIcon name="truck" :size="18" /><span>Tahmini teslim: <b>{{ eta }}</b>{{ product.freeShipping ? ' · Kargo Bedava' : '' }}</span></li>
      <li><AtomsIcon name="package" :size="18" /><span>15 gün içinde ücretsiz iade</span></li>
      <li><AtomsIcon name="shield" :size="18" /><span>Satıcı: <b>{{ product.seller }}</b> <AtomsBadge tone="green">{{ product.sellerRating.toLocaleString('tr-TR') }}</AtomsBadge></span></li>
    </ul>
  </div>
</template>

<style scoped>
.bb { display: flex; flex-direction: column; gap: 14px; }
.bb__title { margin: 0; font-size: 20px; font-weight: 400; line-height: 1.35; }
.bb__brand { font-weight: 700; color: var(--c-text); }
.bb__brand:hover { color: var(--c-primary-text); }
.bb__rating { display: flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; font: inherit; font-size: 13px; color: var(--c-text-2); cursor: pointer; align-self: flex-start; }
.bb__rating span { text-decoration: underline; }
.bb__camp { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 14px; border-radius: var(--radius); background: var(--c-primary-soft); color: var(--c-primary-text); font-size: 13px; flex-wrap: wrap; }
.bb__low { margin: 0; color: var(--c-danger); font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 4px; }
.bb__buy { display: flex; align-items: center; gap: 10px; }
.bb__add { flex: 1; }
.bb__cmp { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; font: inherit; font-size: 13px; color: var(--c-text-2); cursor: pointer; }
.bb__cmp:hover, .bb__cmp[aria-pressed='true'] { color: var(--c-primary-text); }
.bb__info { list-style: none; margin: 4px 0 0; padding: 14px 0 0; border-top: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 10px; font-size: 13px; }
.bb__info li { display: flex; align-items: center; gap: 10px; color: var(--c-text-2); }
.bb__info svg { color: var(--c-primary-text); }
</style>
