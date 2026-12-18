<script setup lang="ts">
// Başlıklı, açılır-kapanır onay kutusu listesi (marka, kategori…). Uzun listede arama kutusu çıkar.
interface Option { id: string; name: string; count: number }
const props = withDefaults(defineProps<{ title: string; options: Option[]; selected: string[]; searchable?: boolean; collapsed?: boolean }>(), { searchable: false, collapsed: false })
const emit = defineEmits<{ toggle: [id: string] }>()
const open = ref(!props.collapsed)
const q = ref('')
const shown = computed(() => {
  const f = q.value.toLocaleLowerCase('tr')
  return f ? props.options.filter((o) => o.name.toLocaleLowerCase('tr').includes(f)) : props.options
})
</script>

<template>
  <section class="fg">
    <button type="button" class="fg__head" :aria-expanded="open" @click="open = !open">
      <span>{{ title }}</span>
      <AtomsIcon name="chevron-down" :size="16" :class="{ 'fg__chev--up': open }" class="fg__chev" />
    </button>
    <div v-show="open" class="fg__body">
      <AtomsInput v-if="searchable && options.length > 6" v-model="q" :placeholder="`${title} ara`" class="fg__search" />
      <ul class="fg__list">
        <li v-for="o in shown" :key="o.id">
          <AtomsCheckbox :model-value="selected.includes(o.id)" @update:model-value="emit('toggle', o.id)">
            {{ o.name }} <span class="fg__count">({{ o.count }})</span>
          </AtomsCheckbox>
        </li>
        <li v-if="!shown.length" class="fg__none">Sonuç yok</li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.fg { border-bottom: 1px solid var(--c-border); padding: 12px 0; }
.fg__head { width: 100%; display: flex; justify-content: space-between; align-items: center; border: 0; background: none; font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; padding: 4px 0; }
.fg__chev { transition: transform .2s; }
.fg__chev--up { transform: rotate(180deg); }
.fg__body { padding-top: 8px; }
.fg__search :deep(input), .fg__search { height: 36px; margin-bottom: 8px; }
.fg__list { list-style: none; margin: 0; padding: 0; max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.fg__count { color: var(--c-muted); font-size: 12px; }
.fg__none { color: var(--c-muted); font-size: 13px; }
</style>
