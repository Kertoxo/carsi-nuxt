<script setup lang="ts">
// Kök bileşen: tema özniteliği <html>'e yazılır (SSR'da çerezden). CSR-only sayfalarda (ödeme, hesabım)
// sunucu render etmediği için küçük satır içi betik çerezi ilk boyamadan önce okur.
const { theme, detectSystem } = useTheme()
useHead({
  htmlAttrs: { 'data-theme': theme },
  script: [{ key: 'tema', tagPosition: 'head', innerHTML: "try{var m=document.cookie.match(/(?:^|; )carsi-tema=(dark|light)/);if(m)document.documentElement.dataset.theme=m[1]}catch(e){}" }]
})
onMounted(detectSystem)
</script>

<template>
  <AtomsIconSprite />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
