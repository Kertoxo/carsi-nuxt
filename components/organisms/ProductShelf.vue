<script setup lang="ts">
import type { ProductSummary } from '~/types/catalog'
// Yatay kaydırmalı ürün rafı (ana sayfa bölümleri, benzer ürünler)
defineProps<{ title: string; products: ProductSummary[]; favorites: number[]; link?: string; until?: string }>()
const emit = defineEmits<{ favorite: [id: number]; add: [product: ProductSummary]; quickView: [id: number] }>()
const track = ref<HTMLElement | null>(null)
const scroll = (d: 1 | -1): void => { track.value?.scrollBy({ left: d * track.value.clientWidth * 0.8, behavior: 'smooth' }) }
</script>

<template>
  <section class="sh">
    <header class="sh__head">
      <h2 class="sh__title">{{ title }}</h2>
      <MoleculesCountdown v-if="until" :until="until" class="sh__cd" />
      <NuxtLink v-if="link" :to="link" class="sh__all">Tümünü Gör <AtomsIcon name="chevron-right" :size="14" /></NuxtLink>
    </header>
    <div class="sh__wrap">
      <AtomsIconButton label="Önceki ürünler" round class="sh__nav sh__nav--l" @click="scroll(-1)"><AtomsIcon name="chevron-left" /></AtomsIconButton>
      <div ref="track" class="sh__track">
        <div v-for="p in products" :key="p.id" class="sh__item">
          <OrganismsProductCard :product="p" :favorite="favorites.includes(p.id)" @favorite="emit('favorite', $event)" @add="emit('add', $event)" @quick-view="emit('quickView', $event)" />
        </div>
      </div>
      <AtomsIconButton label="Sonraki ürünler" round class="sh__nav sh__nav--r" @click="scroll(1)"><AtomsIcon name="chevron-right" /></AtomsIconButton>
    </div>
  </section>
</template>

<style scoped>
.sh { margin: 28px 0; }
.sh__head { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
.sh__title { font-size: 20px; margin: 0; }
.sh__cd { color: var(--c-primary-text); }
.sh__all { margin-left: auto; display: inline-flex; align-items: center; gap: 2px; color: var(--c-primary-text); font-weight: 600; font-size: 13px; }
.sh__wrap { position: relative; }
.sh__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 4 * 14px) / 5); gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding-bottom: 4px; }
.sh__track::-webkit-scrollbar { display: none; }
.sh__item { scroll-snap-align: start; }
.sh__nav { position: absolute; top: 40%; z-index: 2; }
.sh__nav--l { left: -18px; }
.sh__nav--r { right: -18px; }
@media (max-width: 1023px) { .sh__track { grid-auto-columns: 30%; } .sh__nav { display: none; } }
@media (max-width: 640px) { .sh__track { grid-auto-columns: 46%; } .sh__title { font-size: 17px; } }
</style>
