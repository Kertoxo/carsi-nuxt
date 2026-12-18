<script setup lang="ts">
defineProps<{ author: string; rating: number; text: string; date: string; verified?: boolean; removable?: boolean }>()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <article class="ri">
    <header class="ri__head">
      <AtomsRating :value="rating" :size="13" />
      <span class="ri__author">{{ author }}</span>
      <span class="ri__date">{{ formatDate(date) }}</span>
      <AtomsBadge v-if="verified" tone="green"><AtomsIcon name="check" :size="11" />Satın aldı</AtomsBadge>
      <AtomsButton v-if="removable" variant="link" size="sm" class="ri__rm" @click="emit('remove')">Sil</AtomsButton>
    </header>
    <!-- Metin {{ }} ile basılır: Vue HTML'i kaçışlar, XSS çalışmaz -->
    <p class="ri__text">{{ text }}</p>
  </article>
</template>

<style scoped>
.ri { padding: 14px 0; border-bottom: 1px solid var(--c-border); }
.ri__head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 12px; color: var(--c-text-2); }
.ri__author { font-weight: 600; color: var(--c-text); }
.ri__rm { margin-left: auto; }
.ri__text { margin: 8px 0 0; font-size: 14px; line-height: 1.5; white-space: pre-line; word-break: break-word; }
</style>
