<script setup lang="ts">
import type { Toast } from '~/types/ui'
defineProps<{ toast: Toast }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div class="ti" :class="`ti--${toast.kind}`" role="status">
    <AtomsIcon :name="toast.kind === 'error' ? 'alert' : toast.kind === 'success' ? 'check' : 'info'" :size="18" />
    <span class="ti__msg">{{ toast.message }}</span>
    <NuxtLink v-if="toast.action" :to="toast.action.to" class="ti__act" @click="emit('close')">{{ toast.action.label }}</NuxtLink>
    <button type="button" class="ti__x" aria-label="Kapat" @click="emit('close')"><AtomsIcon name="close" :size="16" /></button>
  </div>
</template>

<style scoped>
.ti { display: flex; align-items: center; gap: 10px; min-width: 280px; max-width: 420px; padding: 12px 14px; border-radius: var(--radius); background: #333; color: #fff; box-shadow: 0 6px 20px rgba(0,0,0,.2); font-size: 14px; }
.ti--success { background: #0f9d58; }
.ti--error { background: var(--c-danger); }
.ti__msg { flex: 1; }
.ti__act { font-weight: 700; text-decoration: underline; white-space: nowrap; }
.ti__x { border: 0; background: none; color: inherit; cursor: pointer; padding: 0; display: grid; }
</style>
