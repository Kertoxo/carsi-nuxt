<script setup lang="ts">
// Seçilebilir kart (kargo seçeneği, taksit seçeneği)
defineProps<{ title: string; description?: string; selected: boolean; name: string; value: string; aside?: string }>()
const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <label class="oc" :class="{ 'oc--on': selected }">
    <input type="radio" class="sr-only" :name="name" :value="value" :checked="selected" @change="emit('select')">
    <span class="oc__dot" aria-hidden="true" />
    <span class="oc__body"><b>{{ title }}</b><small v-if="description">{{ description }}</small></span>
    <span v-if="aside" class="oc__aside">{{ aside }}</span>
  </label>
</template>

<style scoped>
.oc { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--c-border); border-radius: var(--radius-lg); cursor: pointer; background: var(--c-surface); }
.oc--on { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.oc__dot { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #bbb; flex: none; }
.oc--on .oc__dot { border-color: var(--c-primary); box-shadow: inset 0 0 0 4px var(--c-primary); }
.oc__body { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.oc__body small { color: var(--c-text-2); }
.oc__aside { font-weight: 700; color: var(--c-primary-text); white-space: nowrap; }
.oc:has(input:focus-visible) { outline: 2px solid var(--c-primary); outline-offset: 2px; }
</style>
