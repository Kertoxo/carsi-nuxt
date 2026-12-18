<script setup lang="ts">
import type { Quote } from '~/types/api'
// Mini sepet çekmecesi
defineProps<{ open: boolean; quote: Quote | null; loading: boolean; count: number }>()
const emit = defineEmits<{ close: []; quantity: [index: number, n: number]; remove: [index: number] }>()
</script>

<template>
  <MoleculesDrawer :open="open" :title="`Sepetim (${count} ürün)`" @close="emit('close')">
    <div v-if="loading && !quote" class="mc__load"><AtomsSpinner /></div>
    <MoleculesEmptyState v-else-if="!count" icon="cart" title="Sepetin boş" text="Beğendiğin ürünleri sepete ekleyerek alışverişe başla.">
      <AtomsButton to="/" @click="emit('close')">Alışverişe Başla</AtomsButton>
    </MoleculesEmptyState>
    <template v-else-if="quote">
      <OrganismsCartLine
        v-for="(l, i) in quote.lines" :key="`${l.productId}-${JSON.stringify(l.variant)}`" :line="l" compact
        @quantity="emit('quantity', i, $event)" @remove="emit('remove', i)"
      />
    </template>
    <template v-if="count && quote" #footer>
      <div class="mc__total"><span>Toplam</span><AtomsPrice :value="quote.total" size="lg" /></div>
      <div class="mc__btns">
        <AtomsButton variant="outline" to="/sepet" block @click="emit('close')">Sepete Git</AtomsButton>
        <AtomsButton to="/odeme/adres" block @click="emit('close')">Siparişi Tamamla</AtomsButton>
      </div>
    </template>
  </MoleculesDrawer>
</template>

<style scoped>
.mc__load { display: grid; place-items: center; padding: 40px; }
.mc__total { display: flex; justify-content: space-between; align-items: center; font-weight: 700; margin-bottom: 12px; }
.mc__btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
