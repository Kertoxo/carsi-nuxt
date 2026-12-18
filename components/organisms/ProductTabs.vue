<script setup lang="ts">
// Ürün sayfası sekmeleri: Ürün Bilgileri / Özellikler / Değerlendirmeler (son sekmenin içeriği slot)
const props = defineProps<{ description: string; specs: Record<string, string>; reviewCount: number; active: 'info' | 'specs' | 'reviews' }>()
const emit = defineEmits<{ change: [tab: 'info' | 'specs' | 'reviews'] }>()
const TABS = computed(() => [
  { id: 'info' as const, label: 'Ürün Açıklaması' },
  { id: 'specs' as const, label: 'Ürün Özellikleri' },
  { id: 'reviews' as const, label: `Değerlendirmeler (${formatCount(props.reviewCount)})` }
])
</script>

<template>
  <section class="pt">
    <div class="pt__head" role="tablist">
      <button v-for="t in TABS" :id="`tab-${t.id}`" :key="t.id" type="button" role="tab" class="pt__tab" :class="{ 'pt__tab--on': active === t.id }" :aria-selected="active === t.id" :aria-controls="`panel-${t.id}`" @click="emit('change', t.id)">{{ t.label }}</button>
    </div>
    <div :id="`panel-${active}`" class="pt__body" role="tabpanel" :aria-labelledby="`tab-${active}`">
      <div v-if="active === 'info'" class="pt__info">
        <p>{{ description }}</p>
        <ul>
          <li>Bu ürün Çarşı güvencesiyle satılmaktadır.</li>
          <li>Kampanya fiyatları sepette sunucu tarafından yeniden hesaplanır.</li>
          <li>15 gün içinde ücretsiz iade edilebilir.</li>
        </ul>
      </div>
      <dl v-else-if="active === 'specs'" class="pt__specs">
        <div v-for="(v, k) in specs" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
        <p v-if="!Object.keys(specs).length">Bu ürün için özellik bilgisi girilmemiş.</p>
      </dl>
      <slot v-else />
    </div>
  </section>
</template>

<style scoped>
.pt { border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-surface); }
.pt__head { display: flex; border-bottom: 1px solid var(--c-border); overflow-x: auto; }
.pt__tab { padding: 14px 20px; border: 0; background: none; font: inherit; font-weight: 600; color: var(--c-text-2); cursor: pointer; border-bottom: 3px solid transparent; white-space: nowrap; }
.pt__tab--on { color: var(--c-primary-text); border-bottom-color: var(--c-primary); }
.pt__body { padding: 20px; }
.pt__info p { margin: 0 0 12px; line-height: 1.6; }
.pt__info ul { margin: 0; padding-left: 18px; color: var(--c-text-2); line-height: 1.8; }
.pt__specs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 24px; margin: 0; }
.pt__specs div { display: flex; justify-content: space-between; padding: 10px 12px; border-bottom: 1px solid var(--c-border); font-size: 14px; }
.pt__specs dt { color: var(--c-text-2); }
.pt__specs dd { margin: 0; font-weight: 600; }
@media (max-width: 640px) { .pt__specs { grid-template-columns: 1fr; } }
</style>
