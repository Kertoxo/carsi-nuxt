<script setup lang="ts">
// Kendi kelime markamız (Trendyol logosu kullanılmaz). Trendyol'un yalın, küçük harfli logo diline benzer.
withDefaults(defineProps<{ size?: number; light?: boolean }>(), { size: 32, light: false })
</script>

<template>
  <span class="logo" :class="{ 'logo--light': light }" :style="{ fontSize: `${size}px` }">çarşı<span class="logo__dot">.</span></span>
</template>

<style scoped>
.logo { font-weight: 700; letter-spacing: -.04em; color: var(--c-text); line-height: 1; font-family: var(--font); }
.logo__dot { color: var(--c-primary-text); }
.logo--light { color: #fff; }
</style>
