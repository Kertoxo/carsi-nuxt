// Karşılaştırmaya ekle/çıkar + bildirim (sayfa / layout)
export function useCompare() {
  const store = useCompareStore()
  const toast = useToast()
  function toggle(id: number): void {
    const r = store.toggle(id)
    if (r === 'FULL') toast.error(`En fazla ${COMPARE_MAX} ürün karşılaştırabilirsin`)
    else if (r) toast.success('Karşılaştırmaya eklendi', store.ids.length > 1 ? { label: 'Karşılaştır', to: compareLink(store.ids) } : undefined)
    else toast.show('Karşılaştırmadan çıkarıldı')
  }
  return { ids: computed(() => store.ids), toggle, remove: store.remove, clear: store.clear, link: computed(() => compareLink(store.ids)) }
}

/** Paylaşılabilir adres: /karsilastir?urunler=1,5,9 */
export const compareLink = (ids: number[]): string => `/karsilastir?urunler=${ids.join(',')}`
