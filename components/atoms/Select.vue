<script setup lang="ts">
import type { SelectOption } from '~/types/ui'
const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ options: SelectOption[]; id?: string; ariaLabel?: string; invalid?: boolean; placeholder?: string }>(), { id: undefined, ariaLabel: undefined, invalid: false, placeholder: undefined })
</script>

<template>
  <select :id="id" v-model="model" class="sel" :class="{ 'sel--invalid': invalid }" :aria-label="ariaLabel">
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>

<style scoped>
.sel { height: 40px; padding: 0 34px 0 12px; border: 1px solid var(--c-border); border-radius: var(--radius); font: inherit; background: var(--c-surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center; appearance: none; cursor: pointer; outline: none; width: 100%; }
.sel:focus { border-color: var(--c-primary); }
.sel--invalid { border-color: var(--c-danger); }
</style>
