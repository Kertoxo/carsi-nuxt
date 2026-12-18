<script setup lang="ts">
// Şifre sıfırlama (CSR): Firebase sıfırlama e-postası. Hesap var/yok bilgisi sızdırılmaz.
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const auth = useAuthStore()
const v = reactive({ email: '' })
const { errors, touch, validate } = useFormValidation(v, { email: [required('E-posta'), email] })
const loading = ref(false)
const sent = ref(false)
const error = ref<string | null>(null)
async function onSubmit(): Promise<void> {
  if (!validate()) return
  loading.value = true
  error.value = null
  try {
    await auth.resetPassword(v.email)
    sent.value = true
  } catch (e) {
    const code = (e as { code?: string } | null)?.code
    // Kullanıcı yoksa da "gönderildi" de: e-posta adresinin kayıtlı olup olmadığı açığa çıkmasın
    if (code === 'auth/user-not-found') sent.value = true
    else error.value = authErrorMessage(e)
  } finally { loading.value = false }
}
useSeoMeta({ title: 'Şifremi Unuttum', description: 'Şifre sıfırlama bağlantısı al.' })
</script>

<template>
  <div class="auth-card">
    <div class="auth-card__body">
      <h1 class="auth-card__title">Şifremi Unuttum</h1>
      <template v-if="!sent">
        <p class="auth-card__lead">Hesabına kayıtlı e-posta adresini gir, şifre sıfırlama bağlantısını gönderelim.</p>
        <form class="auth-card__form" novalidate @submit.prevent="onSubmit">
          <p v-if="error" class="auth-card__warn" role="alert">{{ error }}</p>
          <MoleculesFormField label="E-posta" for="fp-email" :error="errors.email" required>
            <AtomsInput id="fp-email" v-model="v.email" type="email" inputmode="email" autocomplete="email" :invalid="!!errors.email" @blur="touch('email')" />
          </MoleculesFormField>
          <AtomsButton type="submit" block size="lg" :loading="loading" :disabled="!auth.available">Bağlantı Gönder</AtomsButton>
        </form>
      </template>
      <div v-else class="auth-card__done" role="status">
        <AtomsIcon name="mail" :size="40" />
        <p><b>{{ v.email }}</b> adresi kayıtlıysa şifre sıfırlama bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.</p>
      </div>
      <p class="auth-card__alt"><NuxtLink to="/giris">Giriş sayfasına dön</NuxtLink></p>
    </div>
  </div>
</template>
