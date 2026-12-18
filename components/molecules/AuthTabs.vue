<script setup lang="ts">
// Giriş / Üye ol sekme başlığı (Trendyol'daki gibi iki sekme, sayfalar arası bağlantı)
defineProps<{ active: 'giris' | 'kayit' }>()
</script>

<template>
  <nav class="at" aria-label="Giriş veya üyelik">
    <NuxtLink to="/giris" class="at__tab" :class="{ 'at__tab--on': active === 'giris' }" :aria-current="active === 'giris' ? 'page' : undefined">Giriş Yap</NuxtLink>
    <NuxtLink to="/kayit" class="at__tab" :class="{ 'at__tab--on': active === 'kayit' }" :aria-current="active === 'kayit' ? 'page' : undefined">Üye Ol</NuxtLink>
  </nav>
</template>

<style scoped>
.at { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--c-border); }
.at__tab { padding: 14px; text-align: center; font-weight: 600; color: var(--c-text-2); border-bottom: 3px solid transparent; }
.at__tab--on { color: var(--c-primary-text); border-bottom-color: var(--c-primary); }
</style>
