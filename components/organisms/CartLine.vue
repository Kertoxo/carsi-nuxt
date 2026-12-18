<script setup lang="ts">
import type { QuoteLine } from '~/types/api'
// Sepet satırı (sepet sayfası ve mini sepet). compact=true mini sepet görünümüdür.
withDefaults(defineProps<{ line: QuoteLine; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ quantity: [n: number]; remove: [] }>()
</script>

<template>
  <article class="cl" :class="{ 'cl--compact': compact, 'cl--na': !line.available }">
    <NuxtLink :to="productPath({ id: line.productId, slug: 'urun' })" class="cl__img"><AtomsImg :src="line.image" :alt="line.name" :width="160" :height="160" /></NuxtLink>
    <div class="cl__info">
      <p class="cl__name"><b>{{ line.brandName }}</b> {{ line.name }}</p>
      <p v-if="Object.keys(line.variant).length" class="cl__var">
        <span v-for="(v, k) in line.variant" :key="k">{{ k }}: <b>{{ v }}</b></span>
      </p>
      <AtomsBadge v-if="line.campaignBadge" tone="orange"><AtomsIcon name="zap" :size="10" />{{ line.campaignBadge }}</AtomsBadge>
      <p v-if="!line.available" class="cl__warn" role="alert">{{ line.stock > 0 ? `Stokta yalnızca ${line.stock} adet var` : 'Bu ürün tükendi' }}</p>
      <div class="cl__row">
        <MoleculesQuantitySelector :model-value="line.quantity" :max="Math.max(1, Math.min(10, line.stock))" :size="compact ? 'sm' : 'md'" @update:model-value="emit('quantity', $event)" />
        <MoleculesProductPrice :price="line.lineTotal" :old-price="line.oldUnitPrice ? line.oldUnitPrice * line.quantity : null" :size="compact ? 'sm' : 'md'" />
      </div>
    </div>
    <AtomsIconButton label="Sepetten çıkar" class="cl__rm" @click="emit('remove')"><AtomsIcon name="trash" :size="18" /></AtomsIconButton>
  </article>
</template>

<style scoped>
.cl { position: relative; display: flex; gap: 14px; padding: 16px; border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-surface); }
.cl--compact { padding: 12px 0; border: 0; border-bottom: 1px solid var(--c-border); border-radius: 0; }
.cl__img { width: 100px; flex: none; border-radius: var(--radius); overflow: hidden; }
.cl--compact .cl__img { width: 72px; }
.cl__info { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; padding-right: 32px; }
.cl__name { margin: 0; font-size: 14px; line-height: 1.35; }
.cl__var { margin: 0; display: flex; gap: 12px; font-size: 12px; color: var(--c-text-2); }
.cl__warn { margin: 0; font-size: 12px; color: var(--c-danger); font-weight: 600; }
.cl__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: auto; flex-wrap: wrap; }
.cl__rm { position: absolute; top: 10px; right: 10px; color: var(--c-muted); }
.cl--compact .cl__rm { top: 6px; right: -6px; }
.cl--na { background: #fff8f8; }
</style>
