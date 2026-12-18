<script setup lang="ts">
// Genel hata sayfası: 404 ve diğer hatalar (site iskeleti içinde). Hata ayrıntısı kullanıcıya gösterilmez.
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)
const title = computed(() => (is404.value ? 'Aradığın sayfayı bulamadık' : 'Bir şeyler ters gitti'))
const text = computed(() => is404.value
  ? (props.error.statusMessage && props.error.statusMessage !== 'Page Not Found' ? `${props.error.statusMessage}. ` : '') + 'Sayfa taşınmış ya da kaldırılmış olabilir.'
  : 'Beklenmeyen bir hata oluştu. Biraz sonra tekrar dene; sorun sürerse bize yaz.')
const q = ref('')
const goHome = (): Promise<void> => clearError({ redirect: '/' })
const search = (): Promise<void> => clearError({ redirect: q.value.trim() ? `/arama?q=${encodeURIComponent(q.value.trim())}` : '/' })
useSeoMeta({ title: () => (is404.value ? 'Sayfa Bulunamadı' : 'Hata'), robots: 'noindex' })
</script>

<template>
  <AtomsIconSprite />
  <NuxtLayout name="default">
    <div class="container err">
      <p class="err__code" aria-hidden="true">{{ error.statusCode }}</p>
      <h1>{{ title }}</h1>
      <p class="err__txt">{{ text }}</p>
      <form v-if="is404" class="err__search" role="search" @submit.prevent="search">
        <label for="err-q" class="sr-only">Ürün ara</label>
        <AtomsInput id="err-q" v-model="q" type="search" placeholder="Ne aramıştın?" />
        <AtomsButton type="submit">Ara</AtomsButton>
      </form>
      <div class="err__btns">
        <AtomsButton variant="ghost" to="/yardim">Yardım</AtomsButton>
        <AtomsButton @click="goHome">Ana Sayfaya Dön</AtomsButton>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.err { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; padding: 48px 16px; }
.err__code { margin: 0; font-size: 96px; font-weight: 700; line-height: 1; color: var(--c-primary-text); }
.err h1 { margin: 0; font-size: 24px; }
.err__txt { margin: 0; color: var(--c-text-2); max-width: 460px; }
.err__search { display: flex; gap: 8px; width: 100%; max-width: 420px; margin-top: 8px; }
.err__btns { display: flex; gap: 10px; margin-top: 8px; }
</style>
