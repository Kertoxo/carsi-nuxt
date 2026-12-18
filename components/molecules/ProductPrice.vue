<script setup lang="ts">
// Fiyat bloğu: üstü çizili eski fiyat + güncel fiyat + indirim yüzdesi + kampanya rozeti
const props = withDefaults(defineProps<{ price: number; oldPrice?: number | null; campaignBadge?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl'; layout?: 'row' | 'stack' }>(), {
  oldPrice: null, campaignBadge: null, size: 'md', layout: 'stack'
})
const pct = computed(() => discountPercent(props.price, props.oldPrice))
</script>

<template>
  <div class="pp" :class="`pp--${layout}`">
    <div v-if="pct > 0" class="pp__old">
      <AtomsPrice :value="oldPrice ?? price" strike />
      <AtomsBadge tone="red">%{{ pct }}</AtomsBadge>
    </div>
    <AtomsPrice :value="price" :size="size" />
    <AtomsBadge v-if="campaignBadge" tone="orange" class="pp__camp"><AtomsIcon name="zap" :size="11" />{{ campaignBadge }}</AtomsBadge>
  </div>
</template>

<style scoped>
.pp { display: flex; gap: 4px; }
.pp--stack { flex-direction: column; align-items: flex-start; }
.pp--row { flex-direction: row; align-items: center; flex-wrap: wrap; gap: 8px; }
.pp__old { display: flex; align-items: center; gap: 6px; }
.pp__camp { margin-top: 2px; }
</style>
