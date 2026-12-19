<script setup lang="ts">
import type { SampleReview } from '~/types/catalog'
import type { Review } from '~/types/user'
// Değerlendirmeler: özet + yorum yazma formu (yalnızca satın alanlar) + liste
const props = defineProps<{
  rating: number; reviewCount: number; sample: SampleReview[]; reviews: Review[]; loading: boolean
  canReview: boolean; loggedIn: boolean; myReview: Review | null; submitting: boolean; error: string | null
}>()
const emit = defineEmits<{ submit: [v: { rating: number; text: string }]; login: [] }>()
// Formda seçilen puan (prop olan `rating` ürünün ortalaması; aynı adı kullanınca şablonda ortalama 0 görünüyordu)
const myRating = ref(0)
const text = ref('')
const localErr = ref<string | null>(null)
function submit(): void {
  localErr.value = myRating.value < 1 ? 'Lütfen puan verin' : text.value.trim().length < 10 ? 'Yorum en az 10 karakter olmalı' : null
  if (!localErr.value) emit('submit', { rating: myRating.value, text: text.value.trim() })
}
watch(() => props.myReview, (r) => { if (r) { myRating.value = 0; text.value = '' } })
const all = computed(() => [
  ...props.reviews.map((r) => ({ id: r.id, author: r.authorName, rating: r.rating, text: r.text, date: r.createdAt, verified: true })),
  ...props.sample.map((s) => ({ ...s, verified: true }))
])
</script>

<template>
  <section class="rs">
    <div class="rs__sum">
      <b class="rs__big">{{ rating.toLocaleString('tr-TR') }}</b>
      <AtomsRating :value="rating" :size="20" />
      <span>{{ formatCount(reviewCount) }} değerlendirme</span>
    </div>
    <div class="rs__form">
      <p v-if="!loggedIn" class="rs__note">Değerlendirme yapmak için <AtomsButton variant="link" size="sm" @click="emit('login')">giriş yap</AtomsButton>.</p>
      <p v-else-if="myReview" class="rs__note rs__note--ok"><AtomsIcon name="check" :size="16" />Bu ürünü değerlendirdin. Teşekkürler!</p>
      <p v-else-if="!canReview" class="rs__note">Yalnızca bu ürünü satın almış müşteriler değerlendirme yapabilir.</p>
      <form v-else class="rs__write" novalidate @submit.prevent="submit">
        <h3>Ürünü değerlendir</h3>
        <AtomsRating :value="myRating" interactive :size="26" @select="myRating = $event" />
        <label for="rv-text" class="sr-only">Yorumun</label>
        <AtomsTextarea id="rv-text" v-model="text" :rows="3" :maxlength="1000" placeholder="Ürün hakkındaki düşüncelerini yaz (en az 10 karakter)" />
        <p v-if="localErr || error" class="rs__err" role="alert">{{ localErr || error }}</p>
        <AtomsButton type="submit" :loading="submitting">Gönder</AtomsButton>
      </form>
    </div>
    <div v-if="loading" class="rs__load"><AtomsSpinner :size="20" /></div>
    <MoleculesReviewItem v-for="r in all" :key="r.id" :author="r.author" :rating="r.rating" :text="r.text" :date="r.date" :verified="r.verified" />
  </section>
</template>

<style scoped>
.rs__sum { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid var(--c-border); color: var(--c-text-2); }
.rs__big { font-size: 32px; color: var(--c-text); }
.rs__form { padding: 14px 0; border-bottom: 1px solid var(--c-border); }
.rs__note { margin: 0; display: flex; align-items: center; gap: 4px; color: var(--c-text-2); font-size: 14px; }
.rs__note--ok { color: var(--c-success-text); }
.rs__write { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.rs__write h3 { margin: 0; font-size: 16px; }
.rs__err { margin: 0; color: var(--c-danger); font-size: 13px; }
.rs__load { padding: 12px; display: grid; place-items: center; }
</style>
