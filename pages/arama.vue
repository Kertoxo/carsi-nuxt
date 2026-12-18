<script setup lang="ts">
// Arama sonuçları (SSR): /arama?q=... — sonuç yoksa yazım düzeltmesi önerilir
import type { ProductSummary } from '~/types/catalog'
const route = useRoute()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const { search } = useProducts()
const { query, filters, sort, page, setFilters, setSort, setPage, clear } = useListingQuery(() => ({ q: q.value || undefined, category: typeof route.query.category === 'string' ? route.query.category : undefined }))
const { data, status, error, refresh } = await search(query)
const ui = useUiStore()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { addFromCard } = useCart()
const router = useRouter()
const heading = computed(() => q.value || 'Tüm ürünler')
useSeoMeta({ title: () => (q.value ? `"${q.value}" araması` : 'Tüm Ürünler'), description: () => `"${heading.value}" için ${data.value?.total ?? 0} ürün bulundu.`, robots: 'noindex, follow' })
const onCategory = (id: string): Promise<unknown> => router.push({ query: { ...route.query, category: id } })
const onAdd = (p: ProductSummary): Promise<void> => addFromCard(p)
</script>

<template>
  <div class="container srch">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: q ? `“${q}” araması` : 'Tüm ürünler' }]" />
    <p v-if="data?.correction" class="srch__fix">
      “{{ q }}” için sonuç bulunamadı. Bunu mu demek istediniz:
      <NuxtLink :to="{ path: '/arama', query: { q: data.correction } }"><b>{{ data.correction }}</b></NuxtLink>
    </p>
    <MoleculesEmptyState v-if="error" icon="alert" title="Arama yapılamadı" text="Lütfen tekrar deneyin."><AtomsButton @click="refresh()">Tekrar dene</AtomsButton></MoleculesEmptyState>
    <OrganismsProductListing
      v-else :heading="heading" :products="data?.items ?? []" :facets="data?.facets ?? null" :filters="filters" :sort="sort" :page="page"
      :total-pages="data?.totalPages ?? 1" :total="data?.total ?? 0" :loading="status === 'pending'" :favorites="favIds" :filter-open="ui.drawer === 'mobileFilter'" show-categories
      @filters="setFilters" @sort="setSort" @page="setPage" @clear="clear" @category="onCategory" @favorite="toggleFav" @add="onAdd"
      @quick-view="ui.openModal('quickView', { productId: $event })" @open-filter="ui.openDrawer('mobileFilter')" @close-filter="ui.closeDrawer()"
    >
      <template #empty><AtomsButton to="/">Ana sayfaya dön</AtomsButton></template>
    </OrganismsProductListing>
  </div>
</template>

<style scoped>
.srch__fix { background: var(--c-primary-soft); padding: 12px 16px; border-radius: var(--radius); margin: 0 0 16px; }
.srch__fix a { color: var(--c-primary-text); text-decoration: underline; }
</style>
