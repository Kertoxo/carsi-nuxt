<script setup lang="ts">
// Kullanıcı bilgilerim: profil formu (Firestore users/{uid}) + şifre değiştirme bağlantısı
const auth = useAuthStore()
const toast = useToast()
const p = auth.profile
const v = reactive({ firstName: p?.firstName ?? '', lastName: p?.lastName ?? '', phone: p?.phone ?? '', gender: p?.gender ?? 'belirtilmemis' })
watch(() => auth.profile, (np) => { if (np) Object.assign(v, { firstName: np.firstName, lastName: np.lastName, phone: np.phone, gender: np.gender }) })
const { errors, touch, validate } = useFormValidation(v, {
  firstName: [required('Ad'), maxLength(40)], lastName: [required('Soyad'), maxLength(40)], phone: [required('Telefon'), phoneTR]
})
const GENDERS = [{ value: 'kadin', label: 'Kadın' }, { value: 'erkek', label: 'Erkek' }, { value: 'belirtilmemis', label: 'Belirtmek istemiyorum' }]
const saving = ref(false)
async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    await auth.saveProfile({ ...v, gender: v.gender as 'kadin' | 'erkek' | 'belirtilmemis' })
    toast.success('Bilgilerin güncellendi')
  } catch { toast.error('Bilgiler kaydedilemedi') } finally { saving.value = false }
}
const resetSent = ref(false)
async function sendReset(): Promise<void> {
  if (!auth.user?.email) return
  try { await auth.resetPassword(auth.user.email); resetSent.value = true } catch (e) { toast.error(authErrorMessage(e)) }
}
useSeoMeta({ title: 'Kullanıcı Bilgilerim', robots: 'noindex' })
</script>

<template>
  <div class="prof">
    <section class="acc-panel">
      <div class="acc-panel__head"><h1>Kullanıcı Bilgilerim</h1></div>
      <form class="prof__form" novalidate @submit.prevent="save">
        <div class="prof__two">
          <MoleculesFormField label="Ad" for="pf-fn" :error="errors.firstName" required><AtomsInput id="pf-fn" v-model="v.firstName" autocomplete="given-name" :invalid="!!errors.firstName" @blur="touch('firstName')" /></MoleculesFormField>
          <MoleculesFormField label="Soyad" for="pf-ln" :error="errors.lastName" required><AtomsInput id="pf-ln" v-model="v.lastName" autocomplete="family-name" :invalid="!!errors.lastName" @blur="touch('lastName')" /></MoleculesFormField>
        </div>
        <MoleculesFormField label="E-posta" for="pf-em" hint="E-posta adresi değiştirilemez"><AtomsInput id="pf-em" :model-value="auth.user?.email ?? ''" disabled /></MoleculesFormField>
        <MoleculesFormField label="Cep Telefonu" for="pf-ph" :error="errors.phone" required><AtomsInput id="pf-ph" v-model="v.phone" type="tel" inputmode="tel" :invalid="!!errors.phone" @blur="touch('phone')" /></MoleculesFormField>
        <MoleculesFormField label="Cinsiyet" for="pf-g"><AtomsSelect id="pf-g" v-model="v.gender" :options="GENDERS" /></MoleculesFormField>
        <AtomsButton type="submit" :loading="saving" class="prof__save">Güncelle</AtomsButton>
      </form>
    </section>
    <section class="acc-panel">
      <div class="acc-panel__head"><h2>Şifre Güncelleme</h2></div>
      <p v-if="resetSent" class="prof__ok" role="status"><AtomsIcon name="check" :size="16" />Şifre yenileme bağlantısı e-posta adresine gönderildi.</p>
      <template v-else>
        <p class="prof__txt">Güvenliğin için şifre değişikliği e-posta ile doğrulanır.</p>
        <AtomsButton variant="ghost" @click="sendReset">Şifre yenileme bağlantısı gönder</AtomsButton>
      </template>
    </section>
  </div>
</template>

<style scoped>
.prof { display: flex; flex-direction: column; gap: 16px; }
.prof h2 { margin: 0; font-size: 17px; }
.prof__form { display: flex; flex-direction: column; gap: 14px; max-width: 560px; }
.prof__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.prof__save { align-self: flex-start; }
.prof__txt { margin: 0 0 12px; color: var(--c-text-2); font-size: 14px; }
.prof__ok { margin: 0; color: var(--c-success-text); display: flex; gap: 6px; align-items: center; }
</style>
