// Arama kutusu önerileri: yazılanı bekletip (debounce) Express'e sorar
import type { SearchSuggestion } from '~/types/api'

export function useSearchSuggest() {
  const q = ref('')
  const debounced = useDebounce(q, 200)
  const suggestions = ref<SearchSuggestion | null>(null)
  const popular = ref<string[]>(['kulaklık', 'mont', 'kahve', 'parfüm', 'akıllı saat', 'puzzle'])
  const loading = ref(false)
  let seq = 0
  watch(debounced, async (v) => {
    const term = v.trim()
    if (!term) { suggestions.value = null; return }
    const my = ++seq
    loading.value = true
    try {
      const { request } = useApi()
      const r = await request<SearchSuggestion & { popular: string[] }>('/search/suggest', { query: { q: term } })
      if (my === seq) { suggestions.value = r; popular.value = r.popular }
    } catch { if (my === seq) suggestions.value = null } finally { if (my === seq) loading.value = false }
  })
  return { q, suggestions, popular, loading }
}
