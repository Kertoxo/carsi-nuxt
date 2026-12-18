<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: number; min?: number; max?: number; size?: 'sm' | 'md' }>(), { min: 1, max: 10, size: 'md' })
const emit = defineEmits<{ 'update:modelValue': [n: number] }>()
const set = (n: number): void => emit('update:modelValue', Math.min(props.max, Math.max(props.min, n)))
</script>

<template>
  <div class="qs" :class="`qs--${size}`" role="group" aria-label="Adet">
    <button type="button" class="qs__btn" :disabled="modelValue <= min" aria-label="Azalt" @click="set(modelValue - 1)"><AtomsIcon name="minus" :size="16" /></button>
    <span class="qs__val" aria-live="polite">{{ modelValue }}</span>
    <button type="button" class="qs__btn" :disabled="modelValue >= max" aria-label="Artır" @click="set(modelValue + 1)"><AtomsIcon name="plus" :size="16" /></button>
  </div>
</template>

<style scoped>
.qs { display: inline-flex; align-items: center; border: 1px solid var(--c-border); border-radius: 20px; overflow: hidden; background: var(--c-surface); }
.qs__btn { width: 32px; height: 32px; border: 0; background: none; color: var(--c-primary-text); cursor: pointer; display: grid; place-items: center; }
.qs__btn:disabled { color: var(--c-muted); cursor: not-allowed; }
.qs__val { min-width: 28px; text-align: center; font-weight: 600; }
.qs--sm .qs__btn { width: 28px; height: 28px; }
</style>
