<script setup lang="ts">
// Görsel atomu: yüklenemezse yer tutucu gösterir (CDN erişilemezse sayfa bozulmasın)
const props = withDefaults(defineProps<{ src: string; alt: string; ratio?: string; fit?: 'cover' | 'contain'; eager?: boolean; width?: number; height?: number }>(), {
  ratio: '1 / 1', fit: 'cover', eager: false, width: 400, height: 400
})
const failed = ref(false)
const el = ref<HTMLImageElement | null>(null)
watch(() => props.src, () => (failed.value = false))
// SSR'dan gelen görsel, hidrasyondan önce hata vermiş olabilir (@error kaçırılır): yüklenince kontrol et
onMounted(() => { if (el.value && el.value.complete && el.value.naturalWidth === 0) failed.value = true })
</script>

<template>
  <span class="img" :style="{ aspectRatio: props.ratio }">
    <img
      v-if="!failed && props.src" ref="el" :src="props.src" :alt="props.alt" :loading="props.eager ? 'eager' : 'lazy'" decoding="async"
      :width="props.width" :height="props.height" :style="{ objectFit: props.fit }" @error="failed = true"
    >
    <span v-else class="img__ph" role="img" :aria-label="props.alt">
      <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
    </span>
  </span>
</template>

<style scoped>
.img { display: block; width: 100%; overflow: hidden; background: var(--c-bg-2); }
.img img { width: 100%; height: 100%; display: block; }
.img__ph { width: 100%; height: 100%; display: grid; place-items: center; color: var(--c-muted); background: linear-gradient(135deg, var(--c-bg-2), var(--c-border)); }
</style>
