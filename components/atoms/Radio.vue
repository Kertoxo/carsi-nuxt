<script setup lang="ts">
const model = defineModel<string>({ default: '' })
defineProps<{ value: string; name: string; label?: string }>()
</script>

<template>
  <label class="rd">
    <input v-model="model" type="radio" :name="name" :value="value" class="rd__input">
    <span class="rd__dot" aria-hidden="true" />
    <span class="rd__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.rd { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; }
.rd__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.rd__dot { width: 18px; height: 18px; border: 1.5px solid #bbb; border-radius: 50%; flex: none; display: grid; place-items: center; }
.rd__input:checked + .rd__dot { border-color: var(--c-primary); }
.rd__input:checked + .rd__dot::after { content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--c-primary); }
.rd__input:focus-visible + .rd__dot { outline: 2px solid var(--c-primary); outline-offset: 2px; }
</style>
