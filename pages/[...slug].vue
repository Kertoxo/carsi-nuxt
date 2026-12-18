<script setup lang="ts">
useSeoMeta({ title: 'Sayfa Bulunamadı', robots: 'noindex' })
// Eşleşmeyen her adres → 404 (error.vue gösterilir; SSR'da gerçek 404 durum kodu döner)
throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
</script>

<template><div /></template>
