<script setup lang="ts">
const model = defineModel<boolean>({ default: false })
defineProps<{ label?: string; id?: string }>()
</script>

<template>
  <label class="cb">
    <input :id="id" v-model="model" type="checkbox" class="cb__input">
    <span class="cb__box" aria-hidden="true" />
    <span v-if="label || $slots.default" class="cb__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.cb { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; user-select: none; }
.cb__input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.cb__box { width: 18px; height: 18px; border: 1.5px solid #bbb; border-radius: 4px; flex: none; display: grid; place-items: center; transition: all .15s; }
.cb__input:checked + .cb__box { background: var(--c-primary); border-color: var(--c-primary); }
.cb__input:checked + .cb__box::after { content: ''; width: 5px; height: 9px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-1px, -1px); }
.cb__input:focus-visible + .cb__box { outline: 2px solid var(--c-primary); outline-offset: 2px; }
</style>
