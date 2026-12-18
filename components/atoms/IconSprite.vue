<script setup lang="ts">
// Tüm ikonların <symbol> tanımları — sayfada bir kez (app.vue) bulunur, AtomsIcon <use> ile başvurur.
// Yollar koda gömülü sabitlerdir (utils/icons.ts); kullanıcı girdisi değildir.
const symbols = Object.entries(ICON_PATHS)
</script>

<template>
  <svg width="0" height="0" class="sprite" aria-hidden="true" focusable="false">
    <!-- eslint-disable-next-line vue/no-v-html — sabit SVG -->
    <symbol v-for="[name, d] in symbols" :id="`i-${name}`" :key="name" viewBox="0 0 24 24" v-html="d" />
    <symbol id="i-star" viewBox="0 0 24 24"><path :d="STAR_PATH" /></symbol>
  </svg>
</template>

<style scoped>
.sprite { position: absolute; width: 0; height: 0; overflow: hidden; }
</style>
