<script setup lang="ts">
// Ürün detay (SSR): /urun/{slug}-p-{id}. Galeri, satın alma kutusu, sekmeler, yorumlar, benzer ürünler.
// Sayfa "controller": store/composable burada; organism'ler yalnızca props/emit ile konuşur.
import type { ProductSummary } from '~/types/catalog'
import type { Review } from '~/types/user'

const route = useRoute()
const id = computed(() => idFromProductParam(String(route.params.slug)) ?? -1)
if (id.value < 0) throw createError({ statusCode: 404, statusMessage: 'Ürün bulunamadı', fatal: true })

const { detail, similar } = useProducts()
const { data: product, error } = await detail(id)
if (error.value || !product.value) throw createError({ statusCode: 404, statusMessage: 'Ürün bulunamadı', fatal: true })
const { data: similarData } = await similar(id)

// Kanonik slug: yanlış slug ile gelinirse doğru adrese yönlendir (SEO)
const canonical = computed(() => (product.value ? productPath(product.value) : ''))
if (product.value && route.path !== canonical.value) await navigateTo(canonical.value, { redirectCode: 301, replace: true })

const ui = useUiStore()
const catalog = useCatalogStore()
const account = useAccountStore()
const { user } = useAuth()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { add, addFromCard } = useCart()
const toast = useToast()
const { ids: compareIds, toggle: toggleCompare } = useCompare()

const tab = ref<'info' | 'specs' | 'reviews'>('info')
const adding = ref(false)
async function onAdd(v: { variant: Record<string, string>; quantity: number }): Promise<void> {
  if (!product.value) return
  adding.value = true
  try { await add(product.value.id, v.variant, v.quantity, product.value.name) } finally { adding.value = false }
}

// Yorumlar: Firestore'dan okunur (client), yazma Express üzerinden (satın alma kontrolü)
const { reviews, loading: reviewsLoading, reload } = useProductReviews(id)
const canReview = ref(false)
const submitting = ref(false)
const reviewError = ref<string | null>(null)
const myReview = computed<Review | null>(() => reviews.value.find((r) => r.uid === user.value?.uid) ?? null)
watch([user, id], async ([u]) => { canReview.value = u ? await account.canReview(id.value) : false }, { immediate: true })
async function submitReview(v: { rating: number; text: string }): Promise<void> {
  submitting.value = true
  reviewError.value = null
  try {
    await account.addReview({ productId: id.value, rating: v.rating, text: v.text })
    toast.success('Değerlendirmen yayınlandı')
    await reload()
  } catch (e) {
    reviewError.value = apiErrorMessage(e)
  } finally { submitting.value = false }
}
function goReviews(): void {
  tab.value = 'reviews'
  nextTick(() => document.getElementById('urun-sekmeler')?.scrollIntoView({ behavior: 'smooth' }))
}

onMounted(() => { if (product.value) catalog.pushRecent(product.value.id) })
watch(id, (v) => catalog.pushRecent(v))

const crumbs = computed(() => product.value ? [
  { label: 'Ana Sayfa', to: '/' },
  { label: product.value.category.name, to: `/kategori/${product.value.category.slug}` },
  { label: product.value.brandName, to: `/marka/${product.value.brand.slug}` },
  { label: product.value.name }
] : [])

const p = product.value
useSeoMeta({
  title: () => `${product.value?.brandName} ${product.value?.name}`,
  description: () => `${product.value?.brandName} ${product.value?.name} — ${formatPrice(product.value?.price ?? 0)}. ${product.value?.description.slice(0, 120) ?? ''}`,
  ogTitle: () => `${product.value?.brandName} ${product.value?.name} | Çarşı`,
  ogDescription: () => product.value?.description.slice(0, 160) ?? '',
  ogImage: () => product.value?.images[0] ?? '',
  ogType: 'website'
})
// Ürün yapılandırılmış verisi (Google zengin sonuç)
useHead({
  link: [{ rel: 'canonical', href: `${useRuntimeConfig().public.siteUrl}${canonical.value}` }],
  script: p ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: p.brandName }, image: p.images,
    description: p.description, aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'TRY', availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }
  }) }] : []
})
const onCardAdd = (s: ProductSummary): Promise<void> => addFromCard(s)
</script>

<template>
  <div v-if="product" class="container pd">
    <MoleculesBreadcrumb :items="crumbs" />
    <div class="pd__top">
      <OrganismsProductGallery :images="product.images" :name="product.name" :badge="product.campaign?.badge ?? null" />
      <OrganismsProductBuyBox :product="product" :favorite="favIds.includes(product.id)" :adding="adding" :comparing="compareIds.includes(product.id)" @add="onAdd" @compare="toggleCompare(product.id)" @favorite="toggleFav(product.id)" @reviews="goReviews" />
    </div>
    <div id="urun-sekmeler">
      <OrganismsProductTabs :description="product.description" :specs="product.specs" :review-count="product.reviewCount + reviews.length" :active="tab" @change="tab = $event">
        <ClientOnly>
          <OrganismsReviewSection
            :rating="product.rating" :review-count="product.reviewCount + reviews.length" :sample="product.sampleReviews" :reviews="reviews" :loading="reviewsLoading"
            :can-review="canReview" :logged-in="!!user" :my-review="myReview" :submitting="submitting" :error="reviewError"
            @submit="submitReview" @login="ui.openModal('login')"
          />
          <template #fallback><MoleculesReviewItem v-for="r in product.sampleReviews" :key="r.id" :author="r.author" :rating="r.rating" :text="r.text" :date="r.date" verified /></template>
        </ClientOnly>
      </OrganismsProductTabs>
    </div>
    <OrganismsProductShelf
      v-if="similarData?.length" title="Benzer Ürünler" :products="similarData" :favorites="favIds"
      @favorite="toggleFav" @add="onCardAdd" @quick-view="ui.openModal('quickView', { productId: $event })"
    />
  </div>
</template>

<style scoped>
.pd { display: flex; flex-direction: column; gap: 24px; padding-bottom: 24px; }
.pd__top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; }
@media (max-width: 900px) { .pd__top { grid-template-columns: 1fr; } }
</style>
