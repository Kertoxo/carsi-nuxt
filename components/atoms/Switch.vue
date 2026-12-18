<script setup lang="ts">
const model = defineModel<boolean>({ default: false })
defineProps<{ label: string }>()
</script>

<template>
  <label class="sw">
    <input v-model="model" type="checkbox" role="switch" class="sw__input">
    <span class="sw__track" aria-hidden="true"><span class="sw__thumb" /></span>
    <span>{{ label }}</span>
  </label>
</template>

<style scoped>
.sw { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; }
.sw__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.sw__track { width: 38px; height: 22px; border-radius: 11px; background: #ccc; position: relative; transition: background .15s; }
.sw__thumb { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--c-surface); transition: transform .15s; }
.sw__input:checked + .sw__track { background: var(--c-primary); }
.sw__input:checked + .sw__track .sw__thumb { transform: translateX(16px); }
.sw__input:focus-visible + .sw__track { outline: 2px solid var(--c-primary); outline-offset: 2px; }
</style>
