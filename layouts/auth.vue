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

<style>
/* Giriş / kayıt / şifre sayfalarının ortak kartı (sayfalar bu şablonda) */
.auth-card { background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--radius-lg); overflow: hidden; }
.auth-card__body { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
.auth-card__title { margin: 0; font-size: 20px; text-align: center; }
.auth-card__lead { margin: 0; color: var(--c-text-2); font-size: 14px; text-align: center; }
.auth-card__form { display: flex; flex-direction: column; gap: 14px; }
.auth-card__warn { margin: 0; padding: 10px 12px; border-radius: var(--radius); background: var(--c-primary-soft); color: var(--c-primary-text); font-size: 13px; }
.auth-card__alt { margin: 0; text-align: center; font-size: 14px; color: var(--c-text-2); }
.auth-card__alt a { color: var(--c-primary-text); font-weight: 600; }
.auth-card__done { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; color: var(--c-text-2); }
.auth-card__done svg { color: var(--c-success-text); }
</style>
