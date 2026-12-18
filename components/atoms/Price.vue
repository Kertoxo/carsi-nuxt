<script setup lang="ts">
// Tek bir fiyatı biçimlendirir. strike=true üstü çizili eski fiyat içindir.
withDefaults(defineProps<{ value: number; strike?: boolean; size?: 'sm' | 'md' | 'lg' | 'xl'; tone?: 'primary' | 'text' | 'muted' }>(), { strike: false, size: 'md', tone: 'primary' })
</script>

<template>
  <component :is="strike ? 's' : 'span'" class="price" :class="[`price--${size}`, `price--${strike ? 'muted' : tone}`]">{{ formatPrice(value) }}</component>
</template>

<style scoped>
.price { font-weight: 700; white-space: nowrap; }
s.price { font-weight: 400; }
.price--sm { font-size: 13px; }
.price--md { font-size: 16px; }
.price--lg { font-size: 22px; }
.price--xl { font-size: 26px; }
.price--primary { color: var(--c-primary-text); }
.price--text { color: var(--c-text); }
.price--muted { color: var(--c-muted); font-size: .8em; }
</style>
