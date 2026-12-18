<script setup lang="ts">
import type { StaticPage } from '~/types/catalog'
// Express'ten gelen statik sayfa içeriği: başlık + bölümler (metin {{ }} ile basılır, HTML yorumlanmaz)
defineProps<{ page: StaticPage; updated?: string }>()
</script>

<template>
  <div class="sc">
    <h1>{{ page.title }}</h1>
    <p class="sc__lead">{{ page.description }}</p>
    <section v-for="s in page.sections" :key="s.heading">
      <h2>{{ s.heading }}</h2>
      <p v-for="(para, i) in s.body.split('\n')" :key="i">{{ para }}</p>
    </section>
    <p v-if="updated" class="sc__upd">Son güncelleme: {{ updated }}</p>
    <slot />
  </div>
</template>

<style scoped>
.sc h1 { margin: 0 0 6px; font-size: 26px; }
.sc__lead { margin: 0 0 20px; color: var(--c-text-2); }
.sc h2 { font-size: 17px; margin: 22px 0 8px; }
.sc p { margin: 0 0 10px; }
.sc__upd { margin-top: 24px; font-size: 12px; color: var(--c-muted); }
</style>
