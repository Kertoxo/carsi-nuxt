<script setup lang="ts">
defineProps<{ images: string[]; name: string; badge?: string | null }>()
const active = ref(0)
</script>

<template>
  <div class="gal">
    <div class="gal__thumbs" role="tablist" aria-label="Ürün görselleri">
      <button v-for="(src, i) in images" :key="src" type="button" role="tab" class="gal__thumb" :class="{ 'gal__thumb--on': i === active }" :aria-selected="i === active" :aria-label="`${i + 1}. görsel`" @mouseenter="active = i" @click="active = i">
        <AtomsImg :src="src" :alt="''" ratio="3 / 4" :width="80" :height="106" />
      </button>
    </div>
    <div class="gal__main">
      <AtomsImg :src="images[active] ?? ''" :alt="name" ratio="3 / 4" eager fit="cover" :width="600" :height="800" />
      <AtomsBadge v-if="badge" tone="orange" size="md" class="gal__badge"><AtomsIcon name="zap" :size="12" />{{ badge }}</AtomsBadge>
      <AtomsIconButton v-if="images.length > 1" label="Önceki görsel" round class="gal__nav gal__nav--l" @click="active = (active - 1 + images.length) % images.length"><AtomsIcon name="chevron-left" /></AtomsIconButton>
      <AtomsIconButton v-if="images.length > 1" label="Sonraki görsel" round class="gal__nav gal__nav--r" @click="active = (active + 1) % images.length"><AtomsIcon name="chevron-right" /></AtomsIconButton>
    </div>
  </div>
</template>

<style scoped>
.gal { display: grid; grid-template-columns: 72px 1fr; gap: 12px; }
.gal__thumbs { display: flex; flex-direction: column; gap: 8px; }
.gal__thumb { padding: 0; border: 2px solid transparent; border-radius: var(--radius); overflow: hidden; cursor: pointer; background: none; }
.gal__thumb--on { border-color: var(--c-primary); }
.gal__main { position: relative; border: 1px solid var(--c-border); border-radius: var(--radius-lg); overflow: hidden; }
.gal__badge { position: absolute; top: 12px; left: 12px; }
.gal__nav { position: absolute; top: 50%; transform: translateY(-50%); }
.gal__nav--l { left: 10px; }
.gal__nav--r { right: 10px; }
@media (max-width: 760px) { .gal { grid-template-columns: 1fr; } .gal__thumbs { order: 2; flex-direction: row; overflow-x: auto; } .gal__thumb { width: 60px; flex: none; } }
</style>
