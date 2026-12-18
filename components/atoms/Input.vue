<script setup lang="ts">
const model = defineModel<string>({ default: '' })
const props = withDefaults(
  defineProps<{ type?: string; placeholder?: string; id?: string; invalid?: boolean; autocomplete?: string; inputmode?: 'text' | 'numeric' | 'email' | 'tel' | 'search'; maxlength?: number; disabled?: boolean; name?: string }>(),
  { type: 'text', placeholder: '', id: undefined, invalid: false, autocomplete: undefined, inputmode: undefined, maxlength: undefined, disabled: false, name: undefined }
)
const emit = defineEmits<{ blur: []; focus: []; enter: [] }>()
</script>

<template>
  <input
    :id="props.id" v-model="model" :name="props.name" class="input" :class="{ 'input--invalid': props.invalid }" :type="props.type"
    :placeholder="props.placeholder" :autocomplete="props.autocomplete" :inputmode="props.inputmode" :maxlength="props.maxlength"
    :disabled="props.disabled" :aria-invalid="props.invalid || undefined"
    @blur="emit('blur')" @focus="emit('focus')" @keydown.enter="emit('enter')"
  >
</template>

<style scoped>
.input { width: 100%; height: 44px; padding: 0 14px; border: 1px solid var(--c-border); border-radius: var(--radius); font: inherit; font-size: 14px; color: var(--c-text); background: var(--c-surface); outline: none; transition: border-color .15s; }
.input:focus { border-color: var(--c-primary); }
.input--invalid { border-color: var(--c-danger); }
.input:disabled { background: var(--c-bg-2); }
</style>
