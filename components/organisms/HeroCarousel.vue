<script setup lang="ts">
import type { Banner } from '~/types/catalog'
// Ana sayfa kayan banner. Otomatik geçiş yalnızca tarayıcıda başlar (SSR ile aynı ilk görünüm).
const props = defineProps<{ banners: Banner[] }>()
const i = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
const go = (n: number): void => { i.value = (n + props.banners.length) % props.banners.length }
const start = (): void => { stop(); timer = setInterval(() => go(i.value + 1), 5000) }
const stop = (): void => clearInterval(timer)
onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <section class="hero" aria-roledescription="carousel" aria-label="Kampanyalar" @mouseenter="stop" @mouseleave="start">
    <div class="hero__track" :style="{ transform: `translateX(-${i * 100}%)` }">
      <NuxtLink
        v-for="(b, k) in banners" :key="b.id" :to="b.link" class="hero__slide" :aria-hidden="k !== i" :tabindex="k === i ? 0 : -1"
        :style="{ background: `linear-gradient(110deg, ${b.colors.from}, ${b.colors.to})` }"
      >
        <div class="hero__text">
          <h2>{{ b.title }}</h2>
          <p>{{ b.subtitle }}</p>
          <span class="hero__cta">{{ b.cta }} <AtomsIcon name="chevron-right" :size="16" /></span>
        </div>
        <div class="hero__img"><AtomsImg :src="b.image" :alt="''" ratio="16 / 10" :eager="k === 0" :width="640" :height="400" /></div>
      </NuxtLink>
    </div>
    <AtomsIconButton label="Önceki" round class="hero__nav hero__nav--l" @click="go(i - 1)"><AtomsIcon name="chevron-left" /></AtomsIconButton>
    <AtomsIconButton label="Sonraki" round class="hero__nav hero__nav--r" @click="go(i + 1)"><AtomsIcon name="chevron-right" /></AtomsIconButton>
    <div class="hero__dots">
      <button v-for="(b, k) in banners" :key="b.id" type="button" class="hero__dot" :class="{ 'hero__dot--on': k === i }" :aria-label="`${k + 1}. kampanya`" :aria-current="k === i" @click="go(k)" />
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; overflow: hidden; border-radius: var(--radius-lg); }
.hero__track { display: flex; transition: transform .5s ease; }
.hero__slide { flex: 0 0 100%; display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 24px; padding: 32px 48px; color: #fff; min-height: 300px; }
.hero__text h2 { font-size: 36px; margin: 0 0 10px; line-height: 1.1; }
.hero__text p { font-size: 17px; margin: 0 0 20px; opacity: .92; }
.hero__cta { display: inline-flex; align-items: center; gap: 4px; background: #fff; color: #333; font-weight: 700; padding: 10px 18px; border-radius: 24px; }
.hero__img { border-radius: var(--radius-lg); overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
.hero__img :deep(.img) { background: rgba(255,255,255,.15); }
.hero__nav { position: absolute; top: 50%; transform: translateY(-50%); }
.hero__nav--l { left: 12px; }
.hero__nav--r { right: 12px; }
.hero__dots { position: absolute; bottom: 4px; left: 0; right: 0; display: flex; justify-content: center; gap: 0; }
/* Dokunma alanı 24×24 (erişilebilirlik), görünen nokta ::before */
.hero__dot { width: 24px; height: 24px; border: 0; background: none; cursor: pointer; padding: 0; display: grid; place-items: center; }
.hero__dot::before { content: ''; width: 8px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.55); transition: width .2s; }
.hero__dot--on { width: 32px; }
.hero__dot--on::before { width: 24px; background: #fff; }
@media (max-width: 768px) {
  .hero__slide { grid-template-columns: 1fr; padding: 24px 20px 36px; min-height: 220px; }
  .hero__img { display: none; }
  .hero__text h2 { font-size: 26px; }
  .hero__nav { display: none; }
}
</style>
