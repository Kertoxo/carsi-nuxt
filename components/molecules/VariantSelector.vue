<script setup lang="ts">
import type { VariantGroup } from '~/types/catalog'
// Beden/renk seçimi. Seçili değerler v-model ile bir nesnede tutulur.
const model = defineModel<Record<string, string>>({ default: () => ({}) })
defineProps<{ groups: VariantGroup[]; missing?: string[] }>()
const pick = (g: string, o: string): void => { model.value = { ...model.value, [g]: o } }
</script>

<template>
  <div class="vs">
    <fieldset v-for="g in groups" :key="g.name" class="vs__group" :class="{ 'vs__group--missing': missing?.includes(g.name) }">
      <legend>{{ g.name }}: <strong>{{ model[g.name] ?? 'Seçiniz' }}</strong></legend>
      <div class="vs__opts">
        <button
          v-for="o in g.options" :key="o" type="button" class="vs__opt" :class="{ 'vs__opt--on': model[g.name] === o }"
          :aria-pressed="model[g.name] === o" @click="pick(g.name, o)"
        >{{ o }}</button>
      </div>
      <p v-if="missing?.includes(g.name)" class="vs__err" role="alert">Lütfen {{ g.name.toLocaleLowerCase('tr') }} seçin</p>
    </fieldset>
  </div>
</template>

<style scoped>
.vs { display: flex; flex-direction: column; gap: 14px; }
.vs__group { border: 0; padding: 0; margin: 0; }
.vs__group legend { font-size: 14px; margin-bottom: 8px; color: var(--c-text-2); }
.vs__group legend strong { color: var(--c-text); }
.vs__opts { display: flex; flex-wrap: wrap; gap: 8px; }
.vs__opt { min-width: 48px; padding: 8px 14px; border: 1px solid var(--c-border); background: var(--c-surface); border-radius: var(--radius); font: inherit; cursor: pointer; transition: border-color .15s; }
.vs__opt:hover { border-color: var(--c-primary); }
.vs__opt--on { border-color: var(--c-primary); color: var(--c-primary-text); box-shadow: inset 0 0 0 1px var(--c-primary); font-weight: 600; }
.vs__group--missing .vs__opt { border-color: var(--c-danger); }
.vs__err { color: var(--c-danger); font-size: 12px; margin: 6px 0 0; }
</style>
