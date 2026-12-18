<script setup lang="ts">
import type { Facets } from '~/types/api'
import type { FilterState } from '~/types/ui'
// Filtre paneli: kategori/marka/fiyat/puan/kargo. Masaüstünde yan sütun, mobilde çekmece içinde kullanılır.
const props = defineProps<{ facets: Facets; filters: FilterState; showCategories?: boolean }>()
const emit = defineEmits<{ change: [f: FilterState]; category: [id: string]; clear: [] }>()
const patch = (p: Partial<FilterState>): void => emit('change', { ...props.filters, ...p })
const toggleBrand = (id: string): void => {
  const has = props.filters.brands.includes(id)
  patch({ brands: has ? props.filters.brands.filter((b) => b !== id) : [...props.filters.brands, id] })
}
const RATINGS = [4, 3, 2]
</script>

<template>
  <div class="fs">
    <MoleculesFilterGroup
      v-if="showCategories && facets.categories.length > 1" title="Kategori" :options="facets.categories" :selected="[]"
      @toggle="emit('category', $event)"
    />
    <MoleculesFilterGroup title="Marka" :options="facets.brands" :selected="filters.brands" searchable @toggle="toggleBrand" />
    <MoleculesPriceRange :min="filters.minPrice" :max="filters.maxPrice" :bounds="facets.price" @apply="patch({ minPrice: $event.min, maxPrice: $event.max })" />
    <section class="fs__sec">
      <h3>Ürün Puanı</h3>
      <AtomsRadio
        v-for="r in RATINGS" :key="r" :model-value="String(filters.minRating ?? '')" :value="String(r)" name="rating"
        class="fs__rate" @update:model-value="patch({ minRating: Number($event) })"
      >
        <AtomsRating :value="r" :size="13" /> ve üzeri
      </AtomsRadio>
    </section>
    <section class="fs__sec">
      <h3>Teslimat</h3>
      <AtomsCheckbox :model-value="filters.freeShipping" label="Kargo Bedava" @update:model-value="patch({ freeShipping: $event })" />
      <AtomsCheckbox :model-value="filters.inStock" label="Sadece stoktakiler" @update:model-value="patch({ inStock: $event })" />
    </section>
    <AtomsButton variant="ghost" block size="sm" class="fs__clear" @click="emit('clear')">Filtreleri temizle</AtomsButton>
  </div>
</template>

<style scoped>
.fs__sec { padding: 12px 0; border-bottom: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 10px; }
.fs__sec h3 { font-size: 15px; margin: 4px 0 2px; }
.fs__rate { font-size: 13px; }
.fs__clear { margin-top: 14px; }
</style>
