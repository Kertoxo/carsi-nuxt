// Katalog verisini sayfalara getiren useFetch sarmalayıcıları (SSR uyumlu: sunucuda çekilir, istemciye aktarılır).
import type { ApiResponse, HomeResponse, ProductListResponse, ProductQuery } from '~/types/api'
import type { Brand, CampaignWithStatus, Category, FaqItem, ProductDetail, ProductSummary, StaticPage } from '~/types/catalog'

function apiFetch<T>(path: string | (() => string), opts: { query?: Ref<Record<string, unknown>> | ComputedRef<Record<string, unknown>>; key: string | (() => string); lazy?: boolean; server?: boolean }) {
  const base = useRuntimeConfig().public.apiBase
  return useFetch<ApiResponse<T>, unknown, string, 'get', ApiResponse<T>, T>(path, {
    baseURL: base,
    query: opts.query,
    key: typeof opts.key === 'function' ? computed(opts.key) : opts.key,
    lazy: opts.lazy,
    server: opts.server,
    transform: (r) => r.data
  })
}

/** ProductQuery -> URL sorgu nesnesi (boş değerleri atar) */
export function toQuery(q: ProductQuery): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length)) continue
    out[k] = Array.isArray(v) ? v.join(',') : v
  }
  return out
}

export function useProducts() {
  return {
    home: () => apiFetch<HomeResponse>('/home', { key: 'home' }),
    list: (query: ComputedRef<ProductQuery>, key: string) =>
      apiFetch<ProductListResponse>('/products', { query: computed(() => toQuery(query.value)), key: () => `${key}:${JSON.stringify(query.value)}` }),
    search: (query: ComputedRef<ProductQuery>) =>
      apiFetch<ProductListResponse>('/search', { query: computed(() => toQuery(query.value)), key: () => `search:${JSON.stringify(query.value)}` }),
    detail: (id: Ref<number> | ComputedRef<number>) => apiFetch<ProductDetail>(() => `/products/${id.value}`, { key: () => `product:${id.value}` }),
    similar: (id: Ref<number> | ComputedRef<number>) => apiFetch<ProductSummary[]>(() => `/products/${id.value}/similar`, { key: () => `similar:${id.value}`, lazy: true }),
    byIds: (ids: ComputedRef<number[]>, key: string) =>
      apiFetch<ProductSummary[]>('/products-by-ids', { query: computed(() => ({ ids: ids.value.join(',') })), key: () => `${key}:${ids.value.join(',')}`, server: false }),
    categories: () => apiFetch<Category[]>('/categories', { key: 'categories' }),
    category: (slug: Ref<string> | ComputedRef<string>) => apiFetch<Category>(() => `/categories/${slug.value}`, { key: () => `category:${slug.value}` }),
    brands: () => apiFetch<Brand[]>('/brands', { key: 'brands' }),
    brand: (slug: Ref<string> | ComputedRef<string>) => apiFetch<Brand>(() => `/brands/${slug.value}`, { key: () => `brand:${slug.value}` }),
    campaigns: () => apiFetch<CampaignWithStatus[]>('/campaigns', { key: 'campaigns' }),
    campaign: (slug: Ref<string> | ComputedRef<string>) => apiFetch<CampaignWithStatus>(() => `/campaigns/${slug.value}`, { key: () => `campaign:${slug.value}` }),
    page: (slug: string) => apiFetch<StaticPage>(`/pages/${slug}`, { key: `page:${slug}` }),
    faq: () => apiFetch<FaqItem[]>('/faq', { key: 'faq' })
  }
}
