<script setup lang="ts">
import type { ProductSummary } from '~/types/catalog'
// Ürün kartı (Trendyol kart düzeni): görsel, favori, rozetler, marka + ad, puan, fiyat, hover'da "Sepete Ekle"
const props = withDefaults(defineProps<{ product: ProductSummary; favorite?: boolean; eager?: boolean }>(), { favorite: false, eager: false })
const emit = defineEmits<{ favorite: [id: number]; add: [product: ProductSummary]; quickView: [id: number] }>()
const to = computed(() => productPath(props.product))
const out = computed(() => props.product.stock <= 0)
</script>

<template>
  <article class="pc" :class="{ 'pc--out': out }">
    <NuxtLink :to="to" class="pc__media">
      <AtomsImg :src="product.images[0] ?? ''" :alt="product.name" ratio="3 / 4" :eager="eager" :width="300" :height="400" />
      <span class="pc__badges">
        <AtomsBadge v-if="product.campaign" tone="orange"><AtomsIcon name="zap" :size="10" />{{ product.campaign.badge }}</AtomsBadge>
        <AtomsBadge v-if="product.freeShipping" tone="green">Kargo Bedava</AtomsBadge>
      </span>
      <span v-if="out" class="pc__out">Tükendi</span>
    </NuxtLink>
    <AtomsIconButton :label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" round :active="favorite" class="pc__fav" @click="emit('favorite', product.id)">
      <AtomsIcon :name="favorite ? 'heart-fill' : 'heart'" :size="18" />
    </AtomsIconButton>
    <AtomsIconButton label="Hızlı bak" round class="pc__qv" @click="emit('quickView', product.id)"><AtomsIcon name="eye" :size="18" /></AtomsIconButton>
    <NuxtLink :to="to" class="pc__body">
      <h3 class="pc__title"><b>{{ product.brandName }}</b> {{ product.name }}</h3>
      <span class="pc__rating"><AtomsRating :value="product.rating" :size="12" /><small>({{ formatCount(product.reviewCount) }})</small></span>
      <span v-if="product.fastDelivery" class="pc__fast"><AtomsIcon name="truck" :size="13" />Hızlı Teslimat</span>
      <MoleculesProductPrice :price="product.price" :old-price="product.oldPrice" size="md" />
    </NuxtLink>
    <div class="pc__add">
      <AtomsButton block size="sm" :disabled="out" @click="emit('add', product)">{{ out ? 'Tükendi' : 'Sepete Ekle' }}</AtomsButton>
    </div>
  </article>
</template>

<style scoped>
.pc { position: relative; display: flex; flex-direction: column; border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-surface); overflow: hidden; transition: box-shadow .2s; height: 100%; }
.pc:hover { box-shadow: 0 4px 16px rgba(0,0,0,.12); }
.pc__media { position: relative; display: block; }
.pc__badges { position: absolute; left: 8px; bottom: 8px; display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.pc__out { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(255,255,255,.6); font-weight: 700; color: var(--c-text-2); }
.pc__fav { position: absolute; top: 8px; right: 8px; }
.pc__qv { position: absolute; top: 52px; right: 8px; opacity: 0; transition: opacity .15s; }
.pc:hover .pc__qv, .pc__qv:focus-visible { opacity: 1; }
.pc__body { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px 12px; flex: 1; }
.pc__title { margin: 0; font-size: 13px; font-weight: 400; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 35px; }
.pc__title b { font-weight: 700; }
.pc__rating { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--c-muted); }
.pc__fast { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; color: var(--c-success-text); font-weight: 600; }
.pc__add { padding: 0 12px 12px; display: none; }
.pc:hover .pc__add, .pc:focus-within .pc__add { display: block; }
.pc--out .pc__media :deep(img) { filter: grayscale(.6); }
@media (hover: none) { .pc__add { display: block; } .pc__qv { opacity: 1; } }
</style>
