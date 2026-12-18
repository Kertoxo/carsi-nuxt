<script setup lang="ts">
// Sade şablon: giriş / kayıt / şifre sıfırlama (Trendyol giriş sayfası gibi yalnızca logo)
</script>

<template>
  <div class="la">
    <header class="la__head"><NuxtLink to="/" aria-label="Ana sayfa"><AtomsLogo :size="36" /></NuxtLink></header>
    <main id="main" class="la__main"><slot /></main>
    <footer class="la__foot">©2026 Çarşı — eğitim projesi</footer>
  </div>
</template>

<style scoped>
.la { min-height: 100vh; display: flex; flex-direction: column; align-items: center; background: var(--c-bg-2); }
.la__head { padding: 28px 0 20px; }
.la__main { width: 100%; max-width: 460px; padding: 0 16px; flex: 1; }
.la__foot { padding: 24px; font-size: 12px; color: var(--c-muted); }
</style>
