<script setup lang="ts">
// Statik sayfa (SSG — nuxt generate'te HTML olarak üretilir). İçerik Express /api/pages/kullanim-kosullari
definePageMeta({ layout: 'static' })
const { page } = useProducts()
const { data } = await page('kullanim-kosullari')
if (!data.value) throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? '', description: () => data.value?.description ?? '', ogTitle: () => `${data.value?.title} | Çarşı` })
</script>

<template>
  <OrganismsStaticContent v-if="data" :page="data" updated="1 Aralık 2026" />
</template>
