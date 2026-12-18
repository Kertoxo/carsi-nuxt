<script setup lang="ts">
// Kategori listeleme (SSR): filtre, sıralama, sayfalama URL'den okunur.
import type { ProductSummary } from '~/types/catalog'
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { category, list } = useProducts()
const { data: cat, error: catError } = await category(slug)
if (catError.value || !cat.value) throw createError({ statusCode: 404, statusMessage: 'Kategori bulunamadı', fatal: true })

const { query, filters, sort, page, setFilters, setSort, setPage, clear } = useListingQuery(() => ({ category: slug.value }))
const { data, status, error, refresh } = await list(query, 'category')
const ui = useUiStore()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { addFromCard } = useCart()

const sub = computed(() => cat.value?.subcategories.find((s) => s.slug === route.query.sub))
const heading = computed(() => sub.value ? `${cat.value?.name} ${sub.value.name}` : cat.value?.name ?? '')
useSeoMeta({
  title: () => heading.value,
  description: () => `${heading.value} kategorisinde ${data.value?.total ?? ''} ürün. Kampanyalı fiyatlar ve hızlı teslimat Çarşı'da.`,
  ogTitle: () => `${heading.value} | Çarşı`,
  ogType: 'website'
})
const onAdd = (p: ProductSummary): Promise<void> => addFromCard(p)
</script>

<template>
  <div class="container cat">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: cat?.name ?? '', to: `/kategori/${slug}` }, ...(sub ? [{ label: sub.name }] : [])]" />
    <h1 class="cat__title">{{ heading }}</h1>
    <nav v-if="cat?.subcategories.length" class="cat__subs" aria-label="Alt kategoriler">
      <NuxtLink :to="`/kategori/${slug}`" class="cat__sub" :class="{ 'cat__sub--on': !sub }">Tümü</NuxtLink>
      <NuxtLink v-for="s in cat.subcategories" :key="s.slug" :to="`/kategori/${slug}?sub=${s.slug}`" class="cat__sub" :class="{ 'cat__sub--on': sub?.slug === s.slug }">{{ s.name }}</NuxtLink>
    </nav>
    <MoleculesEmptyState v-if="error" icon="alert" title="Ürünler yüklenemedi" text="Lütfen biraz sonra tekrar deneyin.">
      <AtomsButton @click="refresh()">Tekrar dene</AtomsButton>
    </MoleculesEmptyState>
    <OrganismsProductListing
      v-else :heading="heading" :products="data?.items ?? []" :facets="data?.facets ?? null" :filters="filters" :sort="sort" :page="page"
      :total-pages="data?.totalPages ?? 1" :total="data?.total ?? 0" :loading="status === 'pending'" :favorites="favIds" :filter-open="ui.drawer === 'mobileFilter'"
      @filters="setFilters" @sort="setSort" @page="setPage" @clear="clear" @favorite="toggleFav" @add="onAdd"
      @quick-view="ui.openModal('quickView', { productId: $event })" @open-filter="ui.openDrawer('mobileFilter')" @close-filter="ui.closeDrawer()"
    />
  </div>
</template>

<style scoped>
.cat__title { font-size: 22px; margin: 0 0 12px; }
.cat__subs { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 16px; scrollbar-width: none; }
.cat__sub { flex: none; padding: 7px 14px; border: 1px solid var(--c-border); border-radius: 18px; font-size: 13px; }
.cat__sub:hover, .cat__sub--on { border-color: var(--c-primary); color: var(--c-primary-text); background: var(--c-primary-soft); }
</style>
