<script setup lang="ts">
// Ödeme adımları göstergesi: Adres > Kargo > Ödeme
defineProps<{ steps: { label: string; to: string }[]; current: number; reached: number }>()
</script>

<template>
  <ol class="st" aria-label="Ödeme adımları">
    <li v-for="(s, i) in steps" :key="s.to" class="st__item" :class="{ 'st__item--done': i < current, 'st__item--on': i === current }" :aria-current="i === current ? 'step' : undefined">
      <NuxtLink v-if="i <= reached && i !== current" :to="s.to" class="st__link">
        <span class="st__num">{{ i < current ? '✓' : i + 1 }}</span>{{ s.label }}
      </NuxtLink>
      <span v-else class="st__link"><span class="st__num">{{ i + 1 }}</span>{{ s.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.st { display: flex; list-style: none; margin: 0; padding: 0; gap: 8px; }
.st__item { flex: 1; position: relative; }
.st__item:not(:last-child)::after { content: ''; position: absolute; top: 14px; left: calc(50% + 70px); right: calc(-50% + 70px); height: 2px; background: var(--c-border); }
.st__item--done::after { background: var(--c-primary) !important; }
.st__link { display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600; color: var(--c-muted); font-size: 14px; }
.st__num { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; border: 2px solid var(--c-border); background: var(--c-surface); font-size: 13px; }
.st__item--on .st__link { color: var(--c-text); }
.st__item--on .st__num { border-color: var(--c-primary); color: var(--c-primary-text); }
.st__item--done .st__link { color: var(--c-primary-text); }
.st__item--done .st__num { background: var(--c-primary); border-color: var(--c-primary); color: #fff; }
@media (max-width: 640px) { .st__item::after { display: none; } .st__link { flex-direction: column; gap: 4px; font-size: 12px; } }
</style>
