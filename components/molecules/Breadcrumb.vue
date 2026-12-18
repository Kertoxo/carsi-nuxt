<script setup lang="ts">
import type { BreadcrumbItem } from '~/types/ui'
defineProps<{ items: BreadcrumbItem[] }>()
</script>

<template>
  <nav class="bc" aria-label="Sayfa konumu">
    <ol>
      <li v-for="(it, i) in items" :key="i">
        <NuxtLink v-if="it.to && i < items.length - 1" :to="it.to">{{ it.label }}</NuxtLink>
        <span v-else aria-current="page">{{ it.label }}</span>
        <AtomsIcon v-if="i < items.length - 1" name="chevron-right" :size="12" />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bc ol { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; list-style: none; margin: 0; padding: 12px 0; font-size: 12px; color: var(--c-text-2); }
.bc li { display: inline-flex; align-items: center; gap: 6px; }
.bc a:hover { color: var(--c-primary-text); }
.bc [aria-current] { color: var(--c-text); font-weight: 600; }
</style>
