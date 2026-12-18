<script setup lang="ts">
// Favorilerim: Firestore favorites/{uid} içindeki ürün kimlikleri → Express /products-by-ids
import type { ProductSummary } from '~/types/catalog'
const favorites = useFavoritesStore()
const { toggle } = useFavorites()
const { addFromCard } = useCart()
const ui = useUiStore()
const ids = computed(() => favorites.ids)
const { byIds } = useProducts()
const { data, status } = await byIds(ids, 'favorites')
// Kimlik listesinin sırası korunur (en son eklenen önde)
const products = computed(() => (data.value ?? []).filter((p) => ids.value.includes(p.id)))
const onAdd = (p: ProductSummary): Promise<void> => addFromCard(p)
useSeoMeta({ title: 'Favorilerim', robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head"><h1>Favorilerim <small v-if="ids.length">({{ ids.length }} ürün)</small></h1></div>
    <div v-if="status === 'pending' && !data" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="!ids.length" icon="heart" title="Favori listen boş" text="Beğendiğin ürünlerdeki kalp simgesine dokunarak favorilerine ekleyebilirsin.">
      <AtomsButton to="/">Ürünleri Keşfet</AtomsButton>
    </MoleculesEmptyState>
    <h2 v-if="ids.length" class="sr-only">Favori ürünler</h2>
    <OrganismsProductGrid v-if="ids.length && !(status === 'pending' && !data)" :products="products" :favorites="ids" @favorite="toggle" @add="onAdd" @quick-view="ui.openModal('quickView', { productId: $event })" />
  </section>
</template>

<style scoped>
small { font-weight: 400; color: var(--c-text-2); font-size: 14px; }
</style>
