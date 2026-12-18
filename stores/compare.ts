// Karşılaştırma listesi: en fazla 4 ürün, tarayıcıda saklanır (giriş gerekmez)
const KEY = 'carsi:karsilastir'
export const COMPARE_MAX = 4

export const useCompareStore = defineStore('compare', () => {
  const ids = ref<number[]>([])
  const persist = (): void => { try { localStorage.setItem(KEY, JSON.stringify(ids.value)) } catch { /* gizli sekme */ } }
  function load(): void {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      ids.value = Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x)).slice(0, COMPARE_MAX) : []
    } catch { ids.value = [] }
  }
  /** Eklendiyse true, çıkarıldıysa false; liste doluysa 'FULL' */
  function toggle(id: number): boolean | 'FULL' {
    if (ids.value.includes(id)) { ids.value = ids.value.filter((x) => x !== id); persist(); return false }
    if (ids.value.length >= COMPARE_MAX) return 'FULL'
    ids.value = [...ids.value, id]
    persist()
    return true
  }
  const remove = (id: number): void => { ids.value = ids.value.filter((x) => x !== id); persist() }
  const clear = (): void => { ids.value = []; persist() }
  return { ids, load, toggle, remove, clear }
})
