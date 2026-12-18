<script setup lang="ts">
import type { ProductDetail } from '~/types/catalog'
// Hızlı ürün önizleme (modal içeriği): görsel, fiyat, varyant ve adet seçimi
const props = defineProps<{ product: ProductDetail | null; loading: boolean; favorite: boolean }>()
const emit = defineEmits<{ add: [v: { variant: Record<string, string>; quantity: number }]; favorite: [id: number] }>()
const variant = ref<Record<string, string>>({})
const qty = ref(1)
const missing = ref<string[]>([])
watch(() => props.product?.id, () => { variant.value = {}; qty.value = 1; missing.value = [] })
function add(): void {
  if (!props.product) return
  missing.value = props.product.variants.filter((g) => !variant.value[g.name]).map((g) => g.name)
  if (!missing.value.length) emit('add', { variant: variant.value, quantity: qty.value })
}
</script>

<template>
  <div v-if="loading || !product" class="qv__load"><AtomsSpinner /></div>
  <div v-else class="qv">
    <div class="qv__img"><AtomsImg :src="product.images[0] ?? ''" :alt="product.name" ratio="3 / 4" eager /></div>
    <div class="qv__info">
      <h3 class="qv__title"><b>{{ product.brandName }}</b> {{ product.name }}</h3>
      <span class="qv__rate"><AtomsRating :value="product.rating" /><small>{{ product.rating.toLocaleString('tr-TR') }} · {{ formatCount(product.reviewCount) }} değerlendirme</small></span>
      <MoleculesProductPrice :price="product.price" :old-price="product.oldPrice" :campaign-badge="product.campaign?.badge" size="lg" layout="row" />
      <MoleculesVariantSelector v-if="product.variants.length" v-model="variant" :groups="product.variants" :missing="missing" />
      <div class="qv__buy">
        <MoleculesQuantitySelector v-model="qty" :max="Math.max(1, Math.min(10, product.stock))" />
        <AtomsButton size="lg" class="qv__add" :disabled="product.stock <= 0" @click="add">{{ product.stock > 0 ? 'Sepete Ekle' : 'Tükendi' }}</AtomsButton>
        <AtomsIconButton :label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" :active="favorite" round @click="emit('favorite', product.id)">
          <AtomsIcon :name="favorite ? 'heart-fill' : 'heart'" />
        </AtomsIconButton>
      </div>
      <NuxtLink :to="productPath(product)" class="qv__more">Ürün detayına git <AtomsIcon name="chevron-right" :size="14" /></NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.qv__load { display: grid; place-items: center; min-height: 300px; }
.qv { display: grid; grid-template-columns: 280px 1fr; gap: 24px; }
.qv__img { border-radius: var(--radius); overflow: hidden; }
.qv__info { display: flex; flex-direction: column; gap: 14px; }
.qv__title { margin: 0; font-size: 18px; font-weight: 400; }
.qv__rate { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--c-text-2); }
.qv__buy { display: flex; align-items: center; gap: 10px; }
.qv__add { flex: 1; }
.qv__more { color: var(--c-primary-text); font-weight: 600; display: inline-flex; align-items: center; gap: 2px; }
@media (max-width: 640px) { .qv { grid-template-columns: 1fr; } .qv__img { max-width: 220px; } }
</style>
