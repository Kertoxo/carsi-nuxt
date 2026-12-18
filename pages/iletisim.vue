<script setup lang="ts">
// İletişim (SSG): sayfa iskeleti derleme anında üretilir, form tarayıcıda çalışır → POST /api/contact
definePageMeta({ layout: 'static' })
const { page } = useProducts()
const { data } = await page('iletisim')
const v = reactive({ name: '', email: '', subject: '', orderNo: '', message: '' })
const { errors, touch, validate, reset } = useFormValidation(v, {
  name: [required('Ad soyad'), maxLength(60)], email: [required('E-posta'), email], subject: [required('Konu')],
  message: [required('Mesaj'), minLength(20, 'Mesaj'), maxLength(1000, 'Mesaj')]
})
const SUBJECTS = ['Sipariş', 'Kargo ve teslimat', 'İade ve değişim', 'Ödeme', 'Üyelik', 'Diğer'].map((s) => ({ value: s, label: s }))
const sending = ref(false)
const sentTicket = ref<string | null>(null)
const error = ref<string | null>(null)
async function send(): Promise<void> {
  if (!validate()) return
  sending.value = true
  error.value = null
  try {
    const r = await useApi().request<{ ticket: string }>('/contact', { method: 'POST', body: { ...v } })
    sentTicket.value = r.ticket
    Object.assign(v, { name: '', email: '', subject: '', orderNo: '', message: '' })
    reset()
  } catch (e) { error.value = apiErrorMessage(e, 'Mesajın gönderilemedi') } finally { sending.value = false }
}
useSeoMeta({ title: 'İletişim', description: 'Çarşı müşteri hizmetleri ile iletişime geç.', ogTitle: 'İletişim | Çarşı' })
</script>

<template>
  <div class="ct">
    <OrganismsStaticContent v-if="data" :page="data" />
    <h2>Bize Yazın</h2>
    <p v-if="sentTicket" class="ct__ok" role="status"><AtomsIcon name="check" :size="18" />Mesajın alındı. Talep numaran: <b>{{ sentTicket }}</b>. En geç 24 saat içinde dönüş yapacağız.</p>
    <form class="ct__form" novalidate @submit.prevent="send">
      <p v-if="error" class="ct__err" role="alert">{{ error }}</p>
      <div class="ct__two">
        <MoleculesFormField label="Ad Soyad" for="c-name" :error="errors.name" required><AtomsInput id="c-name" v-model="v.name" autocomplete="name" :invalid="!!errors.name" @blur="touch('name')" /></MoleculesFormField>
        <MoleculesFormField label="E-posta" for="c-mail" :error="errors.email" required><AtomsInput id="c-mail" v-model="v.email" type="email" autocomplete="email" :invalid="!!errors.email" @blur="touch('email')" /></MoleculesFormField>
        <MoleculesFormField label="Konu" for="c-sub" :error="errors.subject" required><AtomsSelect id="c-sub" v-model="v.subject" :options="SUBJECTS" placeholder="Konu seçin" :invalid="!!errors.subject" @change="touch('subject')" /></MoleculesFormField>
        <MoleculesFormField label="Sipariş No" for="c-ord" hint="Varsa"><AtomsInput id="c-ord" v-model="v.orderNo" placeholder="CR…" /></MoleculesFormField>
      </div>
      <MoleculesFormField label="Mesajın" for="c-msg" :error="errors.message" required><AtomsTextarea id="c-msg" v-model="v.message" :rows="5" :maxlength="1000" :invalid="!!errors.message" @blur="touch('message')" /></MoleculesFormField>
      <AtomsButton type="submit" :loading="sending" class="ct__send">Gönder</AtomsButton>
    </form>
  </div>
</template>

<style scoped>
.ct h2 { font-size: 18px; margin: 28px 0 12px; }
.ct__form { display: flex; flex-direction: column; gap: 14px; }
.ct__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ct__send { align-self: flex-start; }
.ct__ok { padding: 12px 14px; border-radius: var(--radius); background: var(--c-success-soft); color: var(--c-success-text); display: flex; gap: 8px; align-items: center; }
.ct__err { margin: 0; color: var(--c-danger); }
@media (max-width: 640px) { .ct__two { grid-template-columns: 1fr; } }
</style>
