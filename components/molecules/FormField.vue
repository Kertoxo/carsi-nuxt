<script setup lang="ts">
// Etiket + alan + hata mesajı. Alan slot olarak verilir (Input/Select/Textarea)
defineProps<{ label: string; for: string; error?: string; hint?: string; required?: boolean }>()
</script>

<template>
  <div class="ff" :class="{ 'ff--error': !!error }">
    <label class="ff__label" :for="$props.for">{{ label }}<span v-if="required" aria-hidden="true" class="ff__req">*</span></label>
    <slot />
    <p v-if="error" :id="`${$props.for}-error`" class="ff__error" role="alert"><AtomsIcon name="alert" :size="13" />{{ error }}</p>
    <p v-else-if="hint" class="ff__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.ff { display: flex; flex-direction: column; gap: 6px; }
.ff__label { font-size: 13px; font-weight: 600; color: var(--c-text); }
.ff__req { color: var(--c-danger); margin-left: 2px; }
.ff__error { margin: 0; display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--c-danger); }
.ff__hint { margin: 0; font-size: 12px; color: var(--c-muted); }
</style>
