<script setup lang="ts">
import type { Category } from '~/types/catalog'
// Ana kategori menüsü + üzerine gelince açılan alt kategori paneli (mega menü)
defineProps<{ categories: Category[] }>()
const hovered = ref<string | null>(null)
let t: ReturnType<typeof setTimeout> | undefined
const enter = (id: string): void => { clearTimeout(t); t = setTimeout(() => (hovered.value = id), 120) }
const leave = (): void => { clearTimeout(t); hovered.value = null }
</script>

<template>
  <nav class="cn" aria-label="Kategoriler" @mouseleave="leave">
    <ul class="cn__list container">
      <li v-for="c in categories" :key="c.id" class="cn__item" @mouseenter="enter(c.id)" @focusin="hovered = c.id">
        <NuxtLink :to="`/kategori/${c.slug}`" class="cn__link" :class="{ 'cn__link--on': hovered === c.id }">{{ c.name }}</NuxtLink>
        <div v-if="hovered === c.id" class="cn__mega">
          <div class="container cn__mega-in">
            <div class="cn__col">
              <NuxtLink :to="`/kategori/${c.slug}`" class="cn__head">{{ c.name }} — Tümü ({{ c.productCount }})</NuxtLink>
              <NuxtLink v-for="s in c.subcategories" :key="s.slug" :to="`/kategori/${c.slug}?sub=${s.slug}`" class="cn__sub" @click="leave">{{ s.name }}</NuxtLink>
            </div>
            <NuxtLink :to="`/kategori/${c.slug}`" class="cn__promo" @click="leave">
              <AtomsImg :src="c.image" :alt="c.name" ratio="4 / 3" />
              <span>{{ c.name }} kategorisini keşfet</span>
            </NuxtLink>
          </div>
        </div>
      </li>
      <li class="cn__item cn__item--hl"><NuxtLink to="/kampanya/flas-urunler" class="cn__link cn__flash"><AtomsIcon name="zap" :size="14" />Flaş Ürünler</NuxtLink></li>
    </ul>
  </nav>
</template>

<style scoped>
.cn { border-bottom: 1px solid var(--c-border); background: var(--c-surface); position: relative; }
.cn__list { display: flex; list-style: none; margin: 0 auto; gap: 0; overflow-x: auto; scrollbar-width: none; }
.cn__item { flex: none; }
.cn__link { display: inline-flex; align-items: center; gap: 4px; padding: 10px 12px 12px; font-size: 13px; font-weight: 600; border-bottom: 2px solid transparent; white-space: nowrap; }
.cn__link:hover, .cn__link--on { color: var(--c-primary-text); border-bottom-color: var(--c-primary); }
.cn__item--hl { margin-left: auto; }
.cn__flash { color: var(--c-primary-text); }
.cn__mega { position: absolute; left: 0; right: 0; top: 100%; z-index: 40; background: var(--c-surface); border-top: 1px solid var(--c-border); box-shadow: 0 12px 24px rgba(0,0,0,.08); }
.cn__mega-in { display: flex; gap: 40px; padding-top: 20px; padding-bottom: 24px; }
.cn__col { display: flex; flex-direction: column; gap: 10px; min-width: 220px; }
.cn__head { font-weight: 700; color: var(--c-primary-text); }
.cn__sub { font-size: 13px; color: var(--c-text-2); }
.cn__sub:hover { color: var(--c-primary-text); }
.cn__promo { width: 260px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; font-weight: 600; border-radius: var(--radius); overflow: hidden; }
@media (max-width: 1023px) { .cn { display: none; } }
</style>
