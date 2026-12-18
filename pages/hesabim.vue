<script setup lang="ts">
// Hesabım (CSR, iç içe rota): sol menü account layout'ta, alt sayfalar <NuxtPage> ile
definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Hesabım', description: 'Siparişlerin, adreslerin, favorilerin ve değerlendirmelerin.', robots: 'noindex, nofollow' })
</script>

<template>
  <NuxtPage />
</template>

<style>
/* Hesap alt sayfalarının ortak panel stili */
.acc-panel { border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-surface); padding: 20px; }
.acc-panel__head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
.acc-panel__head h1 { margin: 0; font-size: 20px; }
.acc-panel__load { display: grid; place-items: center; padding: 40px; }
</style>
