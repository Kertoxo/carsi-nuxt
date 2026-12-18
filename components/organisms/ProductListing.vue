<script setup lang="ts">
// Listeleme görünümü (kategori, arama, marka, kampanya sayfaları ortak): filtre paneli + sıralama + ızgara + sayfalama.
// Veri ve filtre durumu sayfadan props ile gelir; değişiklikler emit edilir.
import type { Facets, SortKey } from '~/types/api'
import type { ProductSummary } from '~/types/catalog'
import type { FilterState } from '~/types/ui'

const props = withDefaults(defineProps<{
  products: ProductSummary[]; facets: Facets | null; filters: FilterState; sort: SortKey; page: number; totalPages: number; total: number
  loading: boolean; favorites: number[]; filterOpen: boolean; showCategories?: boolean; heading: string
}>(), { showCategories: false })
const emit = defineEmits<{
  filters: [f: FilterState]; sort: [s: SortKey]; page: [p: number]; clear: []; category: [id: string]
  favorite: [id: number]; add: [p: ProductSummary]; quickView: [id: number]; openFilter: []; closeFilter: []
}>()

const sortModel = computed<SortKey>({ get: () => props.sort, set: (s) => emit('sort', s) })
const brandName = (id: string): string => props.facets?.brands.find((b) => b.id === id)?.name ?? id
const activeTags = computed(() => {
  const f = props.filters
  const tags: { key: string; label: string; next: FilterState }[] = f.brands.map((b) => ({ key: `b-${b}`, label: brandName(b), next: { ...f, brands: f.brands.filter((x) => x !== b) } }))
  if (f.minPrice != null || f.maxPrice != null) tags.push({ key: 'p', label: `${f.minPrice ?? 0} – ${f.maxPrice ?? '∞'} TL`, next: { ...f, minPrice: null, maxPrice: null } })
  if (f.minRating != null) tags.push({ key: 'r', label: `${f.minRating}+ yıldız`, next: { ...f, minRating: null } })
  if (f.freeShipping) tags.push({ key: 'k', label: 'Kargo Bedava', next: { ...f, freeShipping: false } })
  if (f.inStock) tags.push({ key: 's', label: 'Stokta', next: { ...f, inStock: false } })
  return tags
})
</script>

<template>
  <div class="pl">
    <aside class="pl__side" aria-label="Filtreler">
      <OrganismsFilterSidebar v-if="facets && (total > 0 || activeTags.length)" :facets="facets" :filters="filters" :show-categories="showCategories" @change="emit('filters', $event)" @clear="emit('clear')" @category="emit('category', $event)" />
    </aside>
    <section class="pl__main">
      <div class="pl__bar">
        <p class="pl__count"><b>“{{ heading }}”</b> için {{ total }} sonuç listeleniyor</p>
        <AtomsButton variant="ghost" size="sm" class="pl__filter-btn" @click="emit('openFilter')"><AtomsIcon name="filter" :size="16" />Filtrele</AtomsButton>
        <MoleculesSortSelect v-model="sortModel" />
      </div>
      <div v-if="activeTags.length" class="pl__tags">
        <AtomsTag v-for="t in activeTags" :key="t.key" removable active @remove="emit('filters', t.next)">{{ t.label }}</AtomsTag>
        <AtomsButton variant="link" size="sm" @click="emit('clear')">Tümünü temizle</AtomsButton>
      </div>
      <h2 class="sr-only">Ürünler</h2>
      <MoleculesEmptyState v-if="!loading && !products.length" icon="search" title="Aradığın kriterlere uygun ürün bulunamadı" text="Filtreleri azaltmayı ya da farklı bir arama yapmayı deneyebilirsin.">
        <slot name="empty" />
        <AtomsButton v-if="activeTags.length" variant="outline" @click="emit('clear')">Filtreleri temizle</AtomsButton>
      </MoleculesEmptyState>
      <OrganismsProductGrid v-else :products="products" :favorites="favorites" :loading="loading" :class="{ 'pl__grid--busy': loading && products.length }" @favorite="emit('favorite', $event)" @add="emit('add', $event)" @quick-view="emit('quickView', $event)" />
      <MoleculesPagination :page="page" :total-pages="totalPages" @change="emit('page', $event)" />
    </section>

    <MoleculesDrawer :open="filterOpen" title="Filtrele" side="left" width="360px" @close="emit('closeFilter')">
      <OrganismsFilterSidebar v-if="facets" :facets="facets" :filters="filters" :show-categories="showCategories" @change="emit('filters', $event)" @clear="emit('clear')" @category="emit('category', $event)" />
      <template #footer><AtomsButton block @click="emit('closeFilter')">{{ total }} ürünü göster</AtomsButton></template>
    </MoleculesDrawer>
  </div>
</template>

<style scoped>
.pl { display: grid; grid-template-columns: 240px 1fr; gap: 24px; }
.pl__side { position: sticky; top: 8px; align-self: start; max-height: calc(100vh - 16px); overflow-y: auto; padding-right: 4px; }
.pl__main { min-width: 0; }
.pl__bar { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.pl__count { margin: 0; flex: 1; font-size: 14px; color: var(--c-text-2); }
.pl__count b { color: var(--c-text); }
.pl__filter-btn { display: none; }
.pl__tags { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.pl__grid--busy { opacity: .55; transition: opacity .2s; }
@media (max-width: 1023px) {
  .pl { grid-template-columns: 1fr; }
  .pl__side { display: none; }
  .pl__filter-btn { display: inline-flex; }
  .pl__bar { flex-wrap: wrap; }
  .pl__count { flex-basis: 100%; }
}
</style>
