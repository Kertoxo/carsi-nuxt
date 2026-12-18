// Katalog durumu: kategoriler (layout SSR'da bir kez çeker) ve son bakılan ürünler (tarayıcıda saklanır).
import type { Category } from '~/types/catalog'

const RECENT_KEY = 'carsi:son-bakilanlar'
const RECENT_MAX = 12

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const recentIds = ref<number[]>([])

  const setCategories = (list: Category[]): void => { categories.value = list }
  const categoryName = (id: string): string => categories.value.find((c) => c.id === id)?.name ?? id

  function loadRecent(): void {
    if (!import.meta.client) return
    try {
      const v: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
      recentIds.value = Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)).slice(0, RECENT_MAX) : []
    } catch { recentIds.value = [] }
  }
  function pushRecent(id: number): void {
    recentIds.value = [id, ...recentIds.value.filter((x) => x !== id)].slice(0, RECENT_MAX)
    if (import.meta.client) {
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds.value)) } catch { /* gizli sekme */ }
    }
  }

  return { categories, recentIds, setCategories, categoryName, loadRecent, pushRecent }
})
