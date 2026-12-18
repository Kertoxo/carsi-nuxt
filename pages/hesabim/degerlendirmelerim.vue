<script setup lang="ts">
// Değerlendirmelerim: kullanıcının yazdığı yorumlar (Firestore reviews, uid filtresi); silinebilir
const account = useAccountStore()
const toast = useToast()
const loaded = ref(false)
onMounted(async () => { try { await account.loadReviews() } finally { loaded.value = true } })
async function remove(id: string): Promise<void> {
  try { await account.removeReview(id); toast.show('Değerlendirme silindi') } catch { toast.error('Değerlendirme silinemedi') }
}
useSeoMeta({ title: 'Değerlendirmelerim', robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head"><h1>Değerlendirmelerim</h1></div>
    <div v-if="!loaded" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="!account.reviews.length" icon="star" title="Henüz değerlendirme yapmadın" text="Satın aldığın ürünleri ürün sayfasından değerlendirebilirsin.">
      <AtomsButton to="/hesabim/siparislerim">Siparişlerime Git</AtomsButton>
    </MoleculesEmptyState>
    <ul v-else class="rv">
      <li v-for="r in account.reviews" :key="r.id">
        <NuxtLink :to="productPath({ id: r.productId, slug: 'urun' })" class="rv__prod">{{ r.productName }}</NuxtLink>
        <MoleculesReviewItem :author="r.authorName" :rating="r.rating" :text="r.text" :date="r.createdAt" removable @remove="remove(r.id)" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.rv { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.rv__prod { font-weight: 600; color: var(--c-primary-text); font-size: 14px; }
</style>
