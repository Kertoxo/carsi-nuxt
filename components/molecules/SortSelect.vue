<script setup lang="ts">
import type { SortKey } from '~/types/api'
import type { SelectOption } from '~/types/ui'
const model = defineModel<SortKey>({ default: 'onerilen' })
const OPTIONS: SelectOption[] = [
  { value: 'onerilen', label: 'Önerilen' },
  { value: 'fiyat-artan', label: 'En düşük fiyat' },
  { value: 'fiyat-azalan', label: 'En yüksek fiyat' },
  { value: 'en-cok-satan', label: 'En çok satan' },
  { value: 'en-yeni', label: 'En yeniler' },
  { value: 'en-cok-degerlendirilen', label: 'En çok değerlendirilen' }
]
const proxy = computed<string>({ get: () => model.value, set: (v) => (model.value = v as SortKey) })
</script>

<template>
  <div class="ss">
    <AtomsSelect id="sort" v-model="proxy" :options="OPTIONS" aria-label="Sıralama" />
  </div>
</template>

<style scoped>
.ss { width: 210px; }
</style>
