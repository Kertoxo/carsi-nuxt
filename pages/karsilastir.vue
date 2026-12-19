<script setup lang="ts">
// Ürün karşılaştırma (SSR, paylaşılabilir): /karsilastir?urunler=1,5,9 — özellik tablosu, farklı satırlar vurgulanır
import type { ProductDetail } from '~/types/catalog'
const route = useRoute()
const compare = useCompareStore()
const parse = (v: unknown): number[] => String(v ?? '').split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, COMPARE_MAX)
const ids = computed(() => parse(route.query.urunler))
// Adres boşsa tarayıcıdaki listeyi kullan
onMounted(() => { if (!ids.value.length && compare.ids.length) navigateTo(compareLink(compare.ids), { replace: true }) })

const config = useRuntimeConfig()
const { data: products, status } = await useAsyncData(() => `compare:${ids.value.join(',')}`, async () => {
  const list = await Promise.all(ids.value.map((id) => $fetch<{ data: ProductDetail }>(`/products/${id}`, { baseURL: config.public.apiBase }).then((r) => r.data).catch(() => null)))
  return list.filter((p): p is ProductDetail => p !== null)
}, { watch: [ids], default: () => [] })

const onlyDiff = ref(false)
type Row = { label: string; values: string[] }
const rows = computed<Row[]>(() => {
  const ps = products.value
  const base: Row[] = [
    { label: 'Marka', values: ps.map((p) => p.brandName) },
    { label: 'Kategori', values: ps.map((p) => p.category.name) },
    { label: 'Puan', values: ps.map((p) => `${p.rating.toLocaleString('tr-TR')} (${formatCount(p.reviewCount)})`) },
    { label: 'Satıcı', values: ps.map((p) => `${p.seller} · ${p.sellerRating.toLocaleString('tr-TR')}`) },
    { label: 'Kargo', values: ps.map((p) => [p.freeShipping ? 'Kargo Bedava' : 'Ücretli', p.fastDelivery ? 'Hızlı Teslimat' : ''].filter(Boolean).join(' · ')) },
    { label: 'Stok', values: ps.map((p) => (p.stock > 0 ? 'Var' : 'Tükendi')) },
    { label: 'Seçenekler', values: ps.map((p) => p.variants.map((v) => `${v.name}: ${v.options.join(', ')}`).join(' · ') || '—') }
  ]
  const keys = [...new Set(ps.flatMap((p) => Object.keys(p.specs)))]
  const specs = keys.map((k) => ({ label: k, values: ps.map((p) => p.specs[k] ?? '—') }))
  const all = [...base, ...specs]
  return onlyDiff.value ? all.filter((r) => new Set(r.values).size > 1) : all
})
const isDiff = (r: Row): boolean => new Set(r.values).size > 1
const cheapest = computed(() => Math.min(...products.value.map((p) => p.price)))

function removeOne(id: number): void {
  compare.remove(id)
  navigateTo(compareLink(ids.value.filter((x) => x !== id)), { replace: true })
}
const { add } = useCart()
const ui = useUiStore()
// Varyantlı ürünlerde beden/renk seçimi için hızlı bakış açılır
const addOne = (p: ProductDetail): Promise<void> | void => (p.variants.length ? ui.openModal('quickView', { productId: p.id }) : add(p.id, {}, 1, p.name))
const { ids: favIds, toggle: toggleFav } = useFavorites()
useSeoMeta({
  title: () => (products.value.length ? `Karşılaştır: ${products.value.map((p) => p.name).join(' / ')}` : 'Ürün Karşılaştırma'),
  description: 'Ürünleri fiyat, puan ve teknik özelliklerine göre yan yana karşılaştır.',
  robots: 'noindex, follow'
})
</script>

<template>
  <div class="container cmp">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Ürün Karşılaştırma' }]" />
    <header class="cmp__head">
      <h1>Ürün Karşılaştırma</h1>
      <AtomsSwitch v-if="products.length > 1" v-model="onlyDiff" label="Yalnızca farkları göster" />
    </header>
    <div v-if="status === 'pending' && !products.length" class="cmp__load"><AtomsSpinner :size="28" /></div>
    <MoleculesEmptyState v-else-if="products.length < 2" icon="grid" title="Karşılaştırmak için en az 2 ürün seç" text="Ürün sayfalarındaki “Karşılaştır” düğmesiyle en fazla 4 ürün ekleyebilirsin.">
      <AtomsButton to="/">Ürünlere göz at</AtomsButton>
    </MoleculesEmptyState>
    <div v-else class="cmp__scroll">
      <table class="cmp__table">
        <caption class="sr-only">{{ products.length }} ürünün karşılaştırması</caption>
        <thead>
          <tr>
            <th scope="col"><span class="sr-only">Özellik</span></th>
            <th v-for="p in products" :key="p.id" scope="col" class="cmp__prod">
              <AtomsIconButton :label="`${p.name} karşılaştırmadan çıkar`" class="cmp__x" @click="removeOne(p.id)"><AtomsIcon name="close" :size="16" /></AtomsIconButton>
              <NuxtLink :to="productPath(p)"><AtomsImg :src="p.images[0] ?? ''" :alt="p.name" ratio="3 / 4" :width="200" :height="266" /></NuxtLink>
              <NuxtLink :to="productPath(p)" class="cmp__name"><b>{{ p.brandName }}</b> {{ p.name }}</NuxtLink>
              <MoleculesProductPrice :price="p.price" :old-price="p.oldPrice" />
              <AtomsBadge v-if="p.price === cheapest" tone="green">En uygun fiyat</AtomsBadge>
              <div class="cmp__acts">
                <AtomsButton size="sm" :disabled="p.stock <= 0" @click="addOne(p)">Sepete Ekle</AtomsButton>
                <AtomsIconButton :label="favIds.includes(p.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'" :active="favIds.includes(p.id)" @click="toggleFav(p.id)"><AtomsIcon :name="favIds.includes(p.id) ? 'heart-fill' : 'heart'" /></AtomsIconButton>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.label" :class="{ 'cmp__diff': isDiff(r) }">
            <th scope="row">{{ r.label }}</th>
            <td v-for="(v, i) in r.values" :key="i">{{ v }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.cmp { padding-bottom: 32px; }
.cmp__head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.cmp__head h1 { font-size: 22px; margin: 8px 0 16px; }
.cmp__load { display: grid; place-items: center; padding: 48px; }
.cmp__scroll { overflow-x: auto; border: 1px solid var(--c-border); border-radius: var(--radius-lg); }
.cmp__table { width: 100%; border-collapse: collapse; min-width: 640px; font-size: 14px; }
.cmp__table th, .cmp__table td { padding: 10px 14px; border-bottom: 1px solid var(--c-border); text-align: left; vertical-align: top; }
.cmp__table tbody th { width: 170px; color: var(--c-text-2); font-weight: 600; background: var(--c-bg-2); }
.cmp__table { table-layout: fixed; }
.cmp__table thead th:first-child { width: 170px; }
.cmp__prod { position: relative; font-weight: 400; }
.cmp__prod > a:first-of-type { display: block; max-width: 180px; }
.cmp__prod > * + * { margin-top: 8px; }
.cmp__x { position: absolute; top: 6px; right: 6px; z-index: 1; }
.cmp__name { display: block; font-size: 13px; }
.cmp__acts { display: flex; align-items: center; gap: 6px; }
.cmp__diff td { background: var(--c-primary-soft); }
</style>
