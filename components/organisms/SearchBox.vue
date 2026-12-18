<script setup lang="ts">
// Arama kutusu + öneri paneli. Veri dışarıdan gelir (layout getirir); bileşen yalnızca gösterir ve olay bildirir.
import type { SearchSuggestion } from '~/types/api'
const model = defineModel<string>({ default: '' })
const props = defineProps<{ suggestions: SearchSuggestion | null; popular: string[]; loading: boolean }>()
const emit = defineEmits<{ search: [q: string]; pick: [path: string] }>()
const open = ref(false)
const active = ref(-1)
const root = ref<HTMLElement | null>(null)

const links = computed<{ label: string; path: string }[]>(() => {
  const s = props.suggestions
  if (!model.value.trim() || !s) return props.popular.map((p) => ({ label: p, path: `/arama?q=${encodeURIComponent(p)}` }))
  return [
    ...s.products.map((p) => ({ label: p.name, path: productPath(p) })),
    ...s.categories.map((c) => ({ label: c.name, path: `/kategori/${c.id}` })),
    ...s.brands.map((b) => ({ label: b.name, path: `/marka/${b.id}` }))
  ]
})
watch(model, () => (active.value = -1))
function submit(q: string): void {
  if (active.value >= 0 && links.value[active.value]) return choose(links.value[active.value]!.path)
  if (!q.trim()) return
  open.value = false
  emit('search', q.trim())
}
function choose(path: string): void {
  open.value = false
  emit('pick', path)
}
function arrow(d: 1 | -1): void {
  open.value = true
  const n = links.value.length
  if (n) active.value = (active.value + d + n) % n
}
function onDoc(e: MouseEvent): void {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('mousedown', onDoc))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDoc))
const idx = (kind: 'p' | 'c' | 'b', i: number): number => {
  const s = props.suggestions
  if (!s) return i
  return kind === 'p' ? i : kind === 'c' ? s.products.length + i : s.products.length + s.categories.length + i
}
</script>

<template>
  <div ref="root" class="sbx">
    <MoleculesSearchBar v-model="model" :expanded="open" @submit="submit" @focus="open = true" @escape="open = false" @arrow="arrow" />
    <div v-if="open" id="search-panel" class="sbx__panel" role="listbox">
      <template v-if="!model.trim() || !suggestions">
        <p class="sbx__label">Popüler Aramalar</p>
        <div class="sbx__chips">
          <button v-for="(p, i) in popular" :key="p" type="button" class="sbx__chip" :class="{ 'sbx__chip--on': active === i }" @click="choose(`/arama?q=${encodeURIComponent(p)}`)">
            <AtomsIcon name="search" :size="13" />{{ p }}
          </button>
        </div>
      </template>
      <template v-else>
        <div v-if="loading && !suggestions.total" class="sbx__loading"><AtomsSpinner :size="20" /></div>
        <p v-if="suggestions.correction" class="sbx__fix">
          Bunu mu demek istediniz:
          <button type="button" class="sbx__fixbtn" @click="choose(`/arama?q=${encodeURIComponent(suggestions.correction)}`)">{{ suggestions.correction }}</button>
        </p>
        <ul v-if="suggestions.products.length" class="sbx__list">
          <li v-for="(p, i) in suggestions.products" :key="p.id">
            <button type="button" class="sbx__item" :class="{ 'sbx__item--on': active === idx('p', i) }" role="option" :aria-selected="active === idx('p', i)" @click="choose(productPath(p))">
              <span class="sbx__thumb"><AtomsImg :src="p.images[0] ?? ''" :alt="p.name" :width="80" :height="80" /></span>
              <span class="sbx__name"><b>{{ p.brandName }}</b> {{ p.name }}</span>
              <AtomsPrice :value="p.price" size="sm" />
            </button>
          </li>
        </ul>
        <div v-if="suggestions.categories.length || suggestions.brands.length" class="sbx__more">
          <button v-for="(c, i) in suggestions.categories" :key="c.id" type="button" class="sbx__link" :class="{ 'sbx__item--on': active === idx('c', i) }" @click="choose(`/kategori/${c.id}`)">
            <AtomsIcon name="grid" :size="14" />{{ c.name }} <small>kategorisinde ({{ c.count }})</small>
          </button>
          <button v-for="(b, i) in suggestions.brands" :key="b.id" type="button" class="sbx__link" :class="{ 'sbx__item--on': active === idx('b', i) }" @click="choose(`/marka/${b.id}`)">
            <AtomsIcon name="tag" :size="14" />{{ b.name }} <small>markası ({{ b.count }})</small>
          </button>
        </div>
        <button v-if="suggestions.total" type="button" class="sbx__all" @click="submit(model)">“{{ model }}” için tüm sonuçları gör ({{ suggestions.total }})</button>
        <p v-else-if="!loading && !suggestions.correction" class="sbx__none">“{{ model }}” ile eşleşen ürün bulunamadı</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sbx { position: relative; width: 100%; }
.sbx__panel { position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 60; background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--radius-lg); box-shadow: 0 12px 30px rgba(0,0,0,.12); padding: 12px; max-height: 70vh; overflow-y: auto; }
.sbx__label { margin: 0 0 8px; font-weight: 700; font-size: 13px; }
.sbx__chips { display: flex; flex-wrap: wrap; gap: 8px; }
.sbx__chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid var(--c-border); border-radius: 18px; background: var(--c-surface); font: inherit; font-size: 13px; cursor: pointer; }
.sbx__chip:hover, .sbx__chip--on { border-color: var(--c-primary); color: var(--c-primary-text); }
.sbx__list { list-style: none; margin: 0; padding: 0; }
.sbx__item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 6px; border: 0; background: none; border-radius: var(--radius); font: inherit; text-align: left; cursor: pointer; }
.sbx__item:hover, .sbx__item--on { background: var(--c-primary-soft); }
.sbx__thumb { width: 40px; flex: none; border-radius: 4px; overflow: hidden; }
.sbx__name { flex: 1; font-size: 13px; }
.sbx__more { display: flex; flex-direction: column; gap: 2px; border-top: 1px solid var(--c-border); margin-top: 6px; padding-top: 6px; }
.sbx__link { display: flex; align-items: center; gap: 8px; padding: 8px 6px; border: 0; background: none; font: inherit; font-size: 13px; text-align: left; cursor: pointer; border-radius: var(--radius); }
.sbx__link:hover { background: var(--c-primary-soft); }
.sbx__link small { color: var(--c-muted); }
.sbx__all { width: 100%; margin-top: 8px; padding: 10px; border: 0; background: var(--c-bg-2); border-radius: var(--radius); font: inherit; font-weight: 600; color: var(--c-primary-text); cursor: pointer; }
.sbx__fix { margin: 0 0 8px; font-size: 13px; }
.sbx__fixbtn { border: 0; background: none; color: var(--c-primary-text); font: inherit; font-weight: 700; text-decoration: underline; cursor: pointer; }
.sbx__none { margin: 6px 0; color: var(--c-text-2); font-size: 13px; }
.sbx__loading { display: grid; place-items: center; padding: 12px; }
</style>
