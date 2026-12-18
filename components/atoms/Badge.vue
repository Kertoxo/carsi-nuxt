<script setup lang="ts">
type Tone = 'orange' | 'green' | 'red' | 'gray' | 'blue' | 'purple'
withDefaults(defineProps<{ tone?: Tone; size?: 'sm' | 'md' }>(), { tone: 'orange', size: 'sm' })
</script>

<template>
  <span class="badge" :class="[`badge--${tone}`, `badge--${size}`]"><slot /></span>
</template>

<style scoped>
.badge { display: inline-flex; align-items: center; gap: 4px; border-radius: 4px; font-weight: 600; white-space: nowrap; line-height: 1.3; }
.badge--sm { padding: 2px 6px; font-size: 11px; }
.badge--md { padding: 4px 10px; font-size: 13px; }
.badge--orange { background: var(--c-primary-soft); color: var(--c-primary-text); }
.badge--green { background: var(--c-success-soft); color: var(--c-success-text); }
.badge--red { background: var(--c-danger-soft); color: var(--c-danger); }
.badge--gray { background: var(--c-bg-2); color: var(--c-text-2); }
.badge--blue { background: #e8f1fd; color: #1e63c4; }
.badge--purple { background: #f1ebfb; color: #6b46c1; }
</style>
