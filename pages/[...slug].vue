<script setup lang="ts">
// Eşleşmeyen her adres → 404 (error.vue gösterilir; SSR'da gerçek 404 durum kodu döner)
throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
</script>

<template><div /></template>
