<script setup lang="ts">
import type { IconName } from '~/types/ui'
withDefaults(defineProps<{ icon?: IconName; title: string; text?: string }>(), { icon: 'package', text: '' })
</script>

<template>
  <div class="es">
    <span class="es__icon"><AtomsIcon :name="icon" :size="36" /></span>
    <h2 class="es__title">{{ title }}</h2>
    <p v-if="text" class="es__text">{{ text }}</p>
    <slot />
  </div>
</template>

<style scoped>
.es { text-align: center; padding: 48px 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.es__icon { width: 80px; height: 80px; border-radius: 50%; background: var(--c-primary-soft); color: var(--c-primary-text); display: grid; place-items: center; }
.es__title { font-size: 20px; margin: 6px 0 0; }
.es__text { color: var(--c-text-2); margin: 0 0 6px; max-width: 420px; }
</style>
