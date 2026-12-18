// Listeleme sayfaları (kategori, arama, marka, kampanya) için URL <-> filtre durumu eşlemesi.
// Filtreler URL'de tutulur: sayfa yenilense / paylaşılsa da aynı sonuç gelir (SSR ile uyumlu).
import type { ProductQuery, SortKey } from '~/types/api'
import type { FilterState } from '~/types/ui'

const SORTS: SortKey[] = ['onerilen', 'fiyat-artan', 'fiyat-azalan', 'en-yeni', 'en-cok-satan', 'en-cok-degerlendirilen']
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)
const num = (v: unknown): number | null => (typeof v === 'string' && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null)

export function useListingQuery(fixed: () => Partial<ProductQuery>) {
  const route = useRoute()
  const router = useRouter()

  const filters = computed<FilterState>(() => ({
    brands: (str(route.query.marka) ?? '').split(',').filter(Boolean),
    minPrice: num(route.query.min),
    maxPrice: num(route.query.max),
    minRating: num(route.query.puan),
    freeShipping: route.query.kargo === '1',
    inStock: route.query.stok === '1'
  }))
  const sort = computed<SortKey>(() => (SORTS.includes(route.query.sort as SortKey) ? (route.query.sort as SortKey) : 'onerilen'))
  const page = computed(() => Math.max(1, Number(route.query.sayfa) || 1))

  const query = computed<ProductQuery>(() => ({
    ...fixed(),
    sub: str(route.query.sub),
    brand: filters.value.brands,
    minPrice: filters.value.minPrice ?? undefined,
    maxPrice: filters.value.maxPrice ?? undefined,
    minRating: filters.value.minRating ?? undefined,
    freeShipping: filters.value.freeShipping,
    inStock: filters.value.inStock,
    sort: sort.value,
    page: page.value,
    limit: 24
  }))

  function push(patch: Record<string, string | undefined>): void {
    const next: Record<string, string> = {}
    for (const [k, v] of Object.entries({ ...route.query, ...patch })) if (typeof v === 'string' && v) next[k] = v
    router.push({ query: next })
  }
  const setFilters = (f: FilterState): void => push({
    marka: f.brands.join(',') || undefined, min: f.minPrice?.toString(), max: f.maxPrice?.toString(),
    puan: f.minRating?.toString(), kargo: f.freeShipping ? '1' : undefined, stok: f.inStock ? '1' : undefined, sayfa: undefined
  })
  const setSort = (s: SortKey): void => push({ sort: s === 'onerilen' ? undefined : s, sayfa: undefined })
  const setPage = (p: number): void => {
    push({ sayfa: p > 1 ? String(p) : undefined })
    if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const clear = (): void => { router.push({ query: route.query.q ? { q: String(route.query.q) } : {} }) }

  return { query, filters, sort, page, setFilters, setSort, setPage, clear }
}
