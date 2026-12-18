<script setup lang="ts">
defineProps<{ title: string; open: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <div class="acc">
    <button type="button" class="acc__head" :aria-expanded="open" @click="emit('toggle')">
      <span>{{ title }}</span><AtomsIcon name="chevron-down" :size="18" class="acc__chev" :class="{ 'acc__chev--up': open }" />
    </button>
    <div v-show="open" class="acc__body"><slot /></div>
  </div>
</template>

<style scoped>
.acc { border: 1px solid var(--c-border); border-radius: var(--radius); background: var(--c-surface); }
.acc + .acc { margin-top: 8px; }
.acc__head { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border: 0; background: none; font: inherit; font-weight: 600; text-align: left; cursor: pointer; }
.acc__chev { transition: transform .2s; color: var(--c-primary-text); }
.acc__chev--up { transform: rotate(180deg); }
.acc__body { padding: 0 16px 14px; color: var(--c-text-2); line-height: 1.6; }
</style>
