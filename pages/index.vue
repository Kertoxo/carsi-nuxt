<script setup lang="ts">
// Ana sayfa (SSR): banner'lar, kategori balonları, kampanyalar, ürün rafları, markalar, son bakılanlar.
const { home, byIds } = useProducts()
const { data, status, error, refresh } = await home()
const catalog = useCatalogStore()
const { ids: favIds, toggle: toggleFav } = useFavorites()
const { addFromCard } = useCart()
const ui = useUiStore()
const recentIds = computed(() => catalog.recentIds)
const { data: recent } = byIds(recentIds, 'recent')

useSeoMeta({
  title: 'En Trend Ürünler, Kampanyalar ve Fırsatlar',
  description: 'Çarşı\'da moda, elektronik, ev & yaşam ve süpermarket ürünlerinde Efsane Aralık fırsatları. Kargo bedava, kolay iade.',
  ogTitle: 'Çarşı — En Trend Ürünler',
  ogDescription: 'Moda, elektronik ve süpermarkette kampanyalı fiyatlar',
  ogType: 'website'
})
</script>

<template>
  <div class="container home">
    <div v-if="status === 'pending' && !data" class="home__sk">
      <AtomsSkeleton height="300px" radius="10px" />
      <div class="home__sk-row"><AtomsSkeleton v-for="i in 8" :key="i" width="80px" height="80px" radius="50%" /></div>
    </div>
    <MoleculesEmptyState v-else-if="error || !data" icon="alert" title="Sayfa yüklenemedi" text="Katalog servisine ulaşılamadı. API çalışıyor mu? (npm run api)">
      <AtomsButton @click="refresh()">Tekrar dene</AtomsButton>
    </MoleculesEmptyState>
    <template v-else>
      <h1 class="sr-only">Çarşı — En trend ürünler ve kampanyalar</h1>
      <OrganismsHeroCarousel :banners="data.banners" class="home__hero" />

      <nav class="home__cats" aria-label="Kategoriler">
        <MoleculesCategoryBubble v-for="c in data.categories" :key="c.id" :name="c.name" :image="c.image" :to="`/kategori/${c.slug}`" />
      </nav>

      <section v-if="data.campaigns.length" class="home__camps" aria-label="Aktif kampanyalar">
        <NuxtLink v-for="c in data.campaigns.slice(0, 4)" :key="c.id" :to="`/kampanya/${c.slug}`" class="home__camp" :style="{ background: `linear-gradient(120deg, ${c.colors.from}, ${c.colors.to})` }">
          <AtomsBadge tone="gray" class="home__camp-badge">{{ c.badge }}</AtomsBadge>
          <b>{{ c.title }}</b>
          <span>{{ c.subtitle }}</span>
          <MoleculesCountdown :until="c.end" class="home__camp-cd" />
        </NuxtLink>
      </section>

      <OrganismsProductShelf
        v-for="s in data.sections" :key="s.id" :title="s.title" :link="s.link" :products="s.products" :favorites="favIds"
        :until="s.id === 'flas' ? data.campaigns.find((c) => c.id === 'flas-urunler')?.end : undefined"
        @favorite="toggleFav" @add="addFromCard" @quick-view="ui.openModal('quickView', { productId: $event })"
      />

      <section class="home__brands" aria-label="Popüler markalar">
        <h2>Popüler Markalar</h2>
        <div class="home__brand-list">
          <NuxtLink v-for="b in data.brands" :key="b.id" :to="`/marka/${b.slug}`" class="home__brand" :style="{ color: b.logoColor }">{{ b.name }}</NuxtLink>
        </div>
      </section>

      <ClientOnly>
        <OrganismsProductShelf
          v-if="recent?.length" title="Son Gezdiğin Ürünler" :products="recent" :favorites="favIds"
          @favorite="toggleFav" @add="addFromCard" @quick-view="ui.openModal('quickView', { productId: $event })"
        />
      </ClientOnly>
    </template>
  </div>
</template>

<style scoped>
.home { padding-top: 16px; }
.home__hero { margin-bottom: 20px; }
.home__cats { display: flex; gap: 12px; justify-content: space-between; overflow-x: auto; padding: 4px 0 12px; scrollbar-width: none; }
.home__camps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0 8px; }
.home__camp { display: flex; flex-direction: column; gap: 4px; padding: 16px; border-radius: var(--radius-lg); color: #fff; min-height: 128px; }
.home__camp b { font-size: 18px; }
.home__camp span { font-size: 13px; opacity: .9; }
.home__camp-badge { align-self: flex-start; }
.home__camp-cd { margin-top: auto; }
.home__brands h2 { font-size: 20px; margin: 0 0 12px; }
.home__brand-list { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
.home__brand { display: grid; place-items: center; height: 64px; border: 1px solid var(--c-border); border-radius: var(--radius-lg); font-weight: 700; font-size: 17px; letter-spacing: -.02em; transition: box-shadow .2s; }
.home__brand:hover { box-shadow: var(--shadow); }
.home__sk { display: flex; flex-direction: column; gap: 16px; }
.home__sk-row { display: flex; gap: 16px; }
@media (max-width: 1023px) { .home__camps { grid-template-columns: repeat(2, 1fr); } .home__brand-list { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 560px) { .home__camps { grid-template-columns: 1fr; } .home__brand-list { grid-template-columns: repeat(2, 1fr); } }
</style>
