<script setup lang="ts">
// Yalnızca ikon içeren düğmeler için (erişilebilir ad zorunlu)
defineProps<{ label: string; round?: boolean; active?: boolean }>()
const emit = defineEmits<{ click: [e: MouseEvent] }>()
</script>

<template>
  <button type="button" class="ib" :class="{ 'ib--round': round, 'ib--active': active }" :aria-label="label" :aria-pressed="active ?? undefined" @click="emit('click', $event)">
    <slot />
  </button>
</template>

<style scoped>
.ib { display: inline-grid; place-items: center; width: 36px; height: 36px; border: 0; background: transparent; color: var(--c-text); cursor: pointer; border-radius: var(--radius); transition: color .15s, background .15s; }
.ib:hover { color: var(--c-primary-text); }
.ib--round { border-radius: 50%; background: var(--c-surface); box-shadow: 0 1px 4px rgba(0,0,0,.15); }
.ib--active { color: var(--c-primary-text); }
</style>
