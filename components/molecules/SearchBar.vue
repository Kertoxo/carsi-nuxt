<script setup lang="ts">
// Arama kutusu: input + düğme. Öneri paneli dışarıdan (slot) verilir.
const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ placeholder?: string; expanded?: boolean }>(), { placeholder: 'Aradığınız ürün, kategori veya markayı yazınız', expanded: false })
const emit = defineEmits<{ submit: [q: string]; focus: []; escape: []; arrow: [dir: 1 | -1] }>()
</script>

<template>
  <form class="sb" role="search" @submit.prevent="emit('submit', model)">
    <label for="site-search" class="sr-only">Ürün ara</label>
    <input
      id="site-search" v-model="model" class="sb__input" type="search" autocomplete="off" :placeholder="placeholder"
      role="combobox" aria-controls="search-panel" :aria-expanded="expanded" aria-autocomplete="list"
      @focus="emit('focus')" @keydown.esc.prevent="emit('escape')" @keydown.down.prevent="emit('arrow', 1)" @keydown.up.prevent="emit('arrow', -1)"
    >
    <button class="sb__btn" type="submit" aria-label="Ara"><AtomsIcon name="search" :size="20" /></button>
    <slot />
  </form>
</template>

<style scoped>
.sb { position: relative; display: flex; align-items: center; width: 100%; background: var(--c-bg-2); border: 2px solid transparent; border-radius: var(--radius); transition: border-color .15s, background .15s; }
.sb:focus-within { border-color: var(--c-primary); background: var(--c-surface); }
.sb__input { flex: 1; height: 40px; padding: 0 14px; border: 0; background: transparent; font: inherit; font-size: 14px; outline: none; min-width: 0; }
.sb__input::-webkit-search-cancel-button { display: none; }
.sb__btn { border: 0; background: none; color: var(--c-primary-text); padding: 0 12px; height: 40px; cursor: pointer; }
</style>
