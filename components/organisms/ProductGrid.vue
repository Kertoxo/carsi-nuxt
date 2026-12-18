<script setup lang="ts">
import type { ProductSummary } from '~/types/catalog'
withDefaults(defineProps<{ products: ProductSummary[]; favorites: number[]; loading?: boolean; columns?: number }>(), { loading: false, columns: 4 })
const emit = defineEmits<{ favorite: [id: number]; add: [product: ProductSummary]; quickView: [id: number] }>()
</script>

<template>
  <div class="pg" :style="{ '--cols': columns }" :aria-busy="loading">
    <template v-if="loading && !products.length">
      <div v-for="i in columns * 2" :key="i" class="pg__sk">
        <AtomsSkeleton height="0" radius="10px" style="padding-bottom: 133%" />
        <AtomsSkeleton height="12px" width="80%" />
        <AtomsSkeleton height="12px" width="50%" />
      </div>
    </template>
    <OrganismsProductCard
      v-for="(p, i) in products" v-else :key="p.id" :product="p" :favorite="favorites.includes(p.id)" :eager="i < columns"
      @favorite="emit('favorite', $event)" @add="emit('add', $event)" @quick-view="emit('quickView', $event)"
    />
  </div>
</template>

<style scoped>
.pg { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 16px; }
.pg__sk { display: flex; flex-direction: column; gap: 8px; }
@media (max-width: 1023px) { .pg { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; } }
@media (max-width: 640px) { .pg { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } }
</style>
