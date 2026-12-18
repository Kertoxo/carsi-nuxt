<script setup lang="ts">
import type { ProductSummary } from '~/types/catalog'
// Ekranın altında sabit karşılaştırma çubuğu: seçilen ürünler + karşılaştır düğmesi
defineProps<{ products: ProductSummary[]; max: number; link: string }>()
const emit = defineEmits<{ remove: [id: number]; clear: [] }>()
</script>

<template>
  <aside class="cb" aria-label="Karşılaştırma listesi">
    <div class="container cb__in">
      <b class="cb__title">Karşılaştır <small>({{ products.length }}/{{ max }})</small></b>
      <ul class="cb__list">
        <li v-for="p in products" :key="p.id">
          <AtomsImg :src="p.images[0] ?? ''" :alt="''" :width="40" :height="40" />
          <span>{{ p.name }}</span>
          <AtomsIconButton :label="`${p.name} karşılaştırmadan çıkar`" @click="emit('remove', p.id)"><AtomsIcon name="close" :size="14" /></AtomsIconButton>
        </li>
      </ul>
      <AtomsButton variant="link" size="sm" @click="emit('clear')">Temizle</AtomsButton>
      <AtomsButton :to="link" :disabled="products.length < 2">Karşılaştır</AtomsButton>
    </div>
  </aside>
</template>

<style scoped>
.cb { position: fixed; left: 0; right: 0; bottom: 0; z-index: 900; background: var(--c-surface); border-top: 2px solid var(--c-primary); box-shadow: 0 -4px 16px rgba(0,0,0,.1); }
.cb__in { display: flex; align-items: center; gap: 14px; padding-top: 10px; padding-bottom: 10px; }
.cb__title small { font-weight: 400; color: var(--c-text-2); }
.cb__list { list-style: none; margin: 0; padding: 0; display: flex; gap: 10px; flex: 1; overflow-x: auto; }
.cb__list li { display: grid; grid-template-columns: 40px 140px auto; align-items: center; gap: 6px; font-size: 12px; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 4px 6px; }
.cb__list span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 760px) { .cb__list li { grid-template-columns: 40px auto; } .cb__list span { display: none; } .cb__title small { display: none; } }
</style>
