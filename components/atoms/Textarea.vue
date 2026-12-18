<script setup lang="ts">
const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ id?: string; placeholder?: string; rows?: number; maxlength?: number; invalid?: boolean }>(), { id: undefined, placeholder: '', rows: 4, maxlength: 1000, invalid: false })
</script>

<template>
  <textarea :id="id" v-model="model" class="ta" :class="{ 'ta--invalid': invalid }" :rows="rows" :maxlength="maxlength" :placeholder="placeholder" :aria-invalid="invalid || undefined" />
</template>

<style scoped>
.ta { width: 100%; padding: 10px 14px; border: 1px solid var(--c-border); border-radius: var(--radius); font: inherit; resize: vertical; outline: none; }
.ta:focus { border-color: var(--c-primary); }
.ta--invalid { border-color: var(--c-danger); }
</style>
