<script setup lang="ts">
// Kampanya / indirim sayfası (SSR): kampanya başlığı, geri sayım, kapsadığı ürünler
import type { ProductSummary } from '~/types/catalog'
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { campaign, list } = useProducts()
const { data: c, error: cErr } = await campaign(slug)
if (cErr.value || !c.value) throw createError({ statusCode: 404, statusMessage: 'Kampanya bulunamadı', fatal: true })
const { query, filters, sort, page, setFilters, setSort, setPage, clear } = useListingQuery(() => ({ campaign: slug.value }))
const { data, status } = await list(query, 'campaign')
const ui = useUiStore()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { addFromCard } = useCart()
useSeoMeta({ title: () => c.value?.title ?? 'Kampanya', description: () => c.value?.subtitle ?? '', ogTitle: () => `${c.value?.title} | Çarşı`, ogDescription: () => c.value?.subtitle ?? '' })
const onAdd = (p: ProductSummary): Promise<void> => addFromCard(p)
</script>

<template>
  <div v-if="c" class="container camp">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kampanyalar', to: '/kampanyalar' }, { label: c.title }]" />
    <header class="camp__hero" :style="{ background: `linear-gradient(110deg, ${c.colors.from}, ${c.colors.to})` }">
      <AtomsBadge tone="gray" size="md">{{ c.badge }}</AtomsBadge>
      <h1>{{ c.title }}</h1>
      <p>{{ c.subtitle }}</p>
      <MoleculesCountdown v-if="c.status === 'aktif'" :until="c.end" label="Kampanyanın bitmesine kalan süre" class="camp__cd" />
      <p v-else-if="c.status === 'planli'" class="camp__state">Kampanya {{ formatDate(c.start) }} tarihinde başlayacak.</p>
      <p v-else class="camp__state">Bu kampanya sona erdi.</p>
    </header>
    <OrganismsProductListing
      v-if="c.status === 'aktif'" :heading="c.title" :products="data?.items ?? []" :facets="data?.facets ?? null" :filters="filters" :sort="sort" :page="page"
      :total-pages="data?.totalPages ?? 1" :total="data?.total ?? 0" :loading="status === 'pending'" :favorites="favIds" :filter-open="ui.drawer === 'mobileFilter'" show-categories
      @filters="setFilters" @sort="setSort" @page="setPage" @clear="clear" @favorite="toggleFav" @add="onAdd"
      @quick-view="ui.openModal('quickView', { productId: $event })" @open-filter="ui.openDrawer('mobileFilter')" @close-filter="ui.closeDrawer()"
    />
    <MoleculesEmptyState v-else icon="clock" :title="c.status === 'planli' ? 'Kampanya henüz başlamadı' : 'Kampanya sona erdi'" text="Diğer kampanyalara göz atabilirsin.">
      <AtomsButton to="/kampanyalar">Tüm kampanyalar</AtomsButton>
    </MoleculesEmptyState>
  </div>
</template>

<style scoped>
.camp__hero { color: #fff; border-radius: var(--radius-lg); padding: 28px 32px; margin-bottom: 20px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.camp__hero h1 { margin: 4px 0 0; font-size: 32px; }
.camp__hero p { margin: 0; opacity: .92; }
.camp__cd { background: rgba(0,0,0,.2); padding: 6px 12px; border-radius: 18px; margin-top: 8px; font-size: 15px; }
.camp__state { font-weight: 600; margin-top: 8px !important; }
</style>
