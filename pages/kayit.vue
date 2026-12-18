<script setup lang="ts">
// Üye ol (CSR): Firebase Auth hesabı + Firestore users/{uid} profili
definePageMeta({ layout: 'auth', middleware: ['guest'] })
const auth = useAuthStore()
const toast = useToast()
const loading = ref(false)
const error = ref<string | null>(null)
async function onSubmit(v: { firstName: string; lastName: string; phone: string; email: string; password: string }): Promise<void> {
  loading.value = true
  error.value = null
  try {
    await auth.register(v)
    toast.success(`Hoş geldin ${v.firstName}! İlk siparişine özel HOSGELDIN kuponunu kullanabilirsin.`)
    await navigateTo('/')
  } catch (e) {
    error.value = authErrorMessage(e)
  } finally { loading.value = false }
}
useSeoMeta({ title: 'Üye Ol', description: 'Çarşı\'ya ücretsiz üye ol, ilk siparişine özel indirimi kaçırma.' })
</script>

<template>
  <div class="auth-card">
    <MoleculesAuthTabs active="kayit" />
    <div class="auth-card__body">
      <h1 class="sr-only">Üye Ol</h1>
      <p v-if="!auth.available" class="auth-card__warn" role="status">Firebase yapılandırılmadığı için kayıt şu an kullanılamıyor (.env dosyasına bakın).</p>
      <OrganismsRegisterForm :loading="loading" :error="error" :disabled="!auth.available" @submit="onSubmit" />
      <p class="auth-card__alt">Zaten üye misin? <NuxtLink to="/giris">Giriş yap</NuxtLink></p>
    </div>
  </div>
</template>
