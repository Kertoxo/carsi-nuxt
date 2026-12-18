<script setup lang="ts">
// Kurumsal / yardım sayfaları şablonu (SSG): site iskeleti + solda sayfa menüsü
const route = useRoute()
const LINKS = [
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/yardim', label: 'Sıkça Sorulan Sorular' },
  { to: '/iletisim', label: 'İletişim' },
  { to: '/iade-kosullari', label: 'İade Koşulları' },
  { to: '/gizlilik-politikasi', label: 'Gizlilik Politikası' },
  { to: '/kullanim-kosullari', label: 'Kullanım Koşulları' }
]
</script>

<template>
  <NuxtLayout name="default">
    <div class="container lst">
      <nav class="lst__nav" aria-label="Kurumsal sayfalar">
        <h2>Yardım &amp; Kurumsal</h2>
        <NuxtLink v-for="l in LINKS" :key="l.to" :to="l.to" :aria-current="route.path === l.to ? 'page' : undefined" :class="{ on: route.path === l.to }">{{ l.label }}</NuxtLink>
      </nav>
      <article class="lst__body"><slot /></article>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.lst { display: grid; grid-template-columns: 240px 1fr; gap: 24px; padding-top: 24px; padding-bottom: 32px; align-items: start; }
.lst__nav { display: flex; flex-direction: column; border: 1px solid var(--c-border); border-radius: var(--radius-lg); overflow: hidden; }
.lst__nav h2 { margin: 0; padding: 14px 16px; font-size: 15px; background: var(--c-bg-2); }
.lst__nav a { padding: 12px 16px; border-top: 1px solid var(--c-border); color: var(--c-text); font-size: 14px; }
.lst__nav a.on { color: var(--c-primary-text); font-weight: 600; background: var(--c-primary-soft); }
.lst__body { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 24px 28px; min-width: 0; line-height: 1.65; }
@media (max-width: 860px) { .lst { grid-template-columns: 1fr; } .lst__nav { flex-direction: row; overflow-x: auto; } .lst__nav h2 { display: none; } .lst__nav a { border-top: 0; white-space: nowrap; } }
</style>
