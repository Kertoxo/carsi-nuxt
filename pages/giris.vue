<script setup lang="ts">
// Giriş (CSR): başarılıysa ?redirect= ile gelen site içi adrese döner (açık yönlendirme engelli)
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const route = useRoute()
const { login, available } = useAuth()
const loading = ref(false)
const error = ref<string | null>(null)
async function onSubmit(v: { email: string; password: string }): Promise<void> {
  loading.value = true
  error.value = await login(v.email, v.password, safeRedirect(String(route.query.redirect ?? '')) ?? '/')
  loading.value = false
}
useSeoMeta({ title: 'Giriş Yap', description: 'Çarşı hesabına giriş yap; siparişlerini, favorilerini ve adreslerini yönet.' })
</script>

<template>
  <div class="auth-card">
    <MoleculesAuthTabs active="giris" />
    <div class="auth-card__body">
      <h1 class="sr-only">Giriş Yap</h1>
      <p v-if="!available" class="auth-card__warn" role="status">Firebase yapılandırılmadığı için giriş şu an kullanılamıyor (.env dosyasına bakın).</p>
      <OrganismsLoginForm :loading="loading" :error="error" :disabled="!available" @submit="onSubmit" />
      <p class="auth-card__alt">Hesabın yok mu? <NuxtLink to="/kayit">Hemen üye ol</NuxtLink></p>
    </div>
  </div>
</template>
