<script setup lang="ts">
import type { Address } from '~/types/user'
withDefaults(defineProps<{ address: Address; selectable?: boolean; selected?: boolean }>(), { selectable: false, selected: false })
const emit = defineEmits<{ edit: []; remove: []; select: [] }>()
</script>

<template>
  <article class="ac" :class="{ 'ac--sel': selected, 'ac--selectable': selectable }" @click="selectable && emit('select')">
    <header class="ac__head">
      <span v-if="selectable" class="ac__radio" :class="{ 'ac__radio--on': selected }" aria-hidden="true" />
      <strong>{{ address.title }}</strong>
      <AtomsBadge v-if="address.isDefault" tone="gray">Varsayılan</AtomsBadge>
    </header>
    <p class="ac__name">{{ address.firstName }} {{ address.lastName }} · {{ address.phone }}</p>
    <p class="ac__line">{{ address.line }}, {{ address.neighborhood }}</p>
    <p class="ac__line">{{ address.district }} / {{ address.city }}</p>
    <footer class="ac__foot" @click.stop>
      <AtomsButton variant="link" size="sm" @click="emit('edit')"><AtomsIcon name="edit" :size="14" />Düzenle</AtomsButton>
      <AtomsButton variant="link" size="sm" class="ac__rm" @click="emit('remove')"><AtomsIcon name="trash" :size="14" />Sil</AtomsButton>
    </footer>
  </article>
</template>

<style scoped>
.ac { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 14px 16px; background: var(--c-surface); display: flex; flex-direction: column; gap: 4px; }
.ac--selectable { cursor: pointer; }
.ac--sel { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.ac__head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.ac__radio { width: 16px; height: 16px; border: 1.5px solid #bbb; border-radius: 50%; }
.ac__radio--on { border-color: var(--c-primary); box-shadow: inset 0 0 0 4px var(--c-primary); }
.ac__name, .ac__line { margin: 0; font-size: 13px; color: var(--c-text-2); }
.ac__foot { display: flex; gap: 14px; margin-top: 8px; border-top: 1px solid var(--c-border); padding-top: 8px; }
.ac__rm { color: var(--c-text-2); }
</style>
