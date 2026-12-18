<script setup lang="ts">
// Marka / mağaza sayfası (SSR): mağaza başlığı (puan, takipçi) + markanın ürünleri
import type { ProductSummary } from '~/types/catalog'
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { brand, list } = useProducts()
const { data: b, error: bErr } = await brand(slug)
if (bErr.value || !b.value) throw createError({ statusCode: 404, statusMessage: 'Marka bulunamadı', fatal: true })
const { query, filters, sort, page, setFilters, setSort, setPage, clear } = useListingQuery(() => ({}))
const merged = computed(() => ({ ...query.value, brand: [slug.value] }))
const { data, status } = await list(merged, 'brand')
const ui = useUiStore()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { addFromCard } = useCart()
const catalog = useCatalogStore()
const following = ref(false)
useSeoMeta({ title: () => `${b.value?.name} Ürünleri`, description: () => `${b.value?.name} mağazasının tüm ürünleri. Satıcı puanı ${b.value?.rating}.`, ogTitle: () => `${b.value?.name} | Çarşı` })
const onAdd = (p: ProductSummary): Promise<void> => addFromCard(p)
</script>

<template>
  <div v-if="b" class="container brand">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Markalar' }, { label: b.name }]" />
    <header class="brand__head">
      <span class="brand__logo" :style="{ background: b.logoColor }">{{ b.name.charAt(0) }}</span>
      <div class="brand__info">
        <h1>{{ b.name }}</h1>
        <p class="brand__meta">
          <AtomsBadge tone="green" size="md">{{ b.rating.toLocaleString('tr-TR') }} Satıcı Puanı</AtomsBadge>
          <span>{{ formatCount(b.followers + (following ? 1 : 0)) }} takipçi</span>
          <span>{{ b.productCount }} ürün</span>
        </p>
        <p class="brand__desc">{{ b.description }}</p>
        <p class="brand__cats">Kategoriler: <NuxtLink v-for="c in b.categoryIds" :key="c" :to="`/kategori/${c}`">{{ catalog.categoryName(c) }}</NuxtLink></p>
      </div>
      <AtomsButton :variant="following ? 'ghost' : 'primary'" @click="following = !following">{{ following ? 'Takip Ediliyor' : 'Takip Et' }}</AtomsButton>
    </header>
    <OrganismsProductListing
      :heading="b.name" :products="data?.items ?? []" :facets="data?.facets ?? null" :filters="filters" :sort="sort" :page="page"
      :total-pages="data?.totalPages ?? 1" :total="data?.total ?? 0" :loading="status === 'pending'" :favorites="favIds" :filter-open="ui.drawer === 'mobileFilter'"
      @filters="setFilters" @sort="setSort" @page="setPage" @clear="clear" @favorite="toggleFav" @add="onAdd"
      @quick-view="ui.openModal('quickView', { productId: $event })" @open-filter="ui.openDrawer('mobileFilter')" @close-filter="ui.closeDrawer()"
    />
  </div>
</template>

<style scoped>
.brand__head { display: flex; align-items: center; gap: 20px; padding: 20px; border: 1px solid var(--c-border); border-radius: var(--radius-lg); margin-bottom: 20px; }
.brand__logo { width: 84px; height: 84px; border-radius: 50%; color: #fff; display: grid; place-items: center; font-size: 36px; font-weight: 700; flex: none; }
.brand__info { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.brand__info h1 { margin: 0; font-size: 24px; }
.brand__meta { display: flex; align-items: center; gap: 14px; margin: 0; font-size: 13px; color: var(--c-text-2); flex-wrap: wrap; }
.brand__desc, .brand__cats { margin: 0; font-size: 13px; color: var(--c-text-2); }
.brand__cats a { color: var(--c-primary-text); margin-left: 6px; }
@media (max-width: 640px) { .brand__head { flex-direction: column; align-items: flex-start; } }
</style>
