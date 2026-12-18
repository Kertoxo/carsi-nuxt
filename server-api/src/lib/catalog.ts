// Katalog sorguları: filtreleme, sıralama, sayfalama, facet'ler, arama önerileri.
import type { Facets, ProductListResponse, ProductQuery, SearchSuggestion, SortKey } from '../../../types/api'
import type { Product, ProductDetail, ProductRecord, ProductSummary } from '../../../types/catalog'
import { brandById, categoryById, db, productById } from '../data'
import { activeCampaigns, priceProduct } from './pricing'
import { correctQuery, fold, matchesQuery, MID_MIN, relevance, tokens, type SearchContext } from './search'

export const ctx: SearchContext = {
  brandName: (id) => brandById.get(id)?.name ?? '',
  categoryName: (id) => categoryById.get(id)?.name ?? ''
}

export function priced(p: ProductRecord, now = new Date()): Product {
  return priceProduct(p, activeCampaigns(db.campaigns, now), ctx.brandName(p.brandId))
}

export function toSummary(p: Product): ProductSummary {
  const { id, slug, name, brandId, brandName, categoryId, price, oldPrice, images, rating, reviewCount, stock, freeShipping, fastDelivery, campaign, variants } = p
  return { id, slug, name, brandId, brandName, categoryId, price, oldPrice, images: images.slice(0, 2), rating, reviewCount, stock, freeShipping, fastDelivery, campaign, hasVariants: variants.length > 0 }
}

export function detail(id: number): ProductDetail | null {
  const raw = productById.get(id)
  if (!raw) return null
  const p = priced(raw)
  const cat = categoryById.get(raw.categoryId)
  const brand = brandById.get(raw.brandId)
  return {
    ...p,
    sampleReviews: raw.sampleReviews,
    category: { id: cat?.id ?? raw.categoryId, slug: cat?.slug ?? raw.categoryId, name: cat?.name ?? '' },
    brand: { id: brand?.id ?? raw.brandId, slug: brand?.slug ?? raw.brandId, name: brand?.name ?? '', rating: brand?.rating ?? 0, followers: brand?.followers ?? 0 }
  }
}

const SORTERS: Record<SortKey, (a: Product, b: Product) => number> = {
  'onerilen': (a, b) => b.rating * Math.log10(b.reviewCount + 10) - a.rating * Math.log10(a.reviewCount + 10),
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  'en-yeni': (a, b) => b.createdAt.localeCompare(a.createdAt),
  'en-cok-satan': (a, b) => b.soldCount - a.soldCount,
  'en-cok-degerlendirilen': (a, b) => b.reviewCount - a.reviewCount
}
export const SORT_KEYS = Object.keys(SORTERS) as SortKey[]

function facetsOf(list: Product[]): Facets {
  const brands = new Map<string, { id: string; name: string; count: number }>()
  const cats = new Map<string, { id: string; name: string; count: number }>()
  let min = Infinity
  let max = 0
  for (const p of list) {
    const b = brands.get(p.brandId) ?? { id: p.brandId, name: p.brandName, count: 0 }
    b.count++
    brands.set(p.brandId, b)
    const c = cats.get(p.categoryId) ?? { id: p.categoryId, name: ctx.categoryName(p.categoryId), count: 0 }
    c.count++
    cats.set(p.categoryId, c)
    min = Math.min(min, p.price)
    max = Math.max(max, p.price)
  }
  return {
    brands: [...brands.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr')),
    categories: [...cats.values()].sort((a, b) => b.count - a.count),
    price: { min: Number.isFinite(min) ? Math.floor(min) : 0, max: Math.ceil(max) }
  }
}

/**
 * GET /api/products ve /api/search ortak motoru.
 * Facet'ler, marka/fiyat filtresi uygulanmadan ÖNCEKİ kümeden hesaplanır (kullanıcı başka markayı da seçebilsin).
 */
export function listProducts(query: ProductQuery, now = new Date()): ProductListResponse {
  const active = activeCampaigns(db.campaigns, now)
  let base = db.products
  if (query.ids?.length) {
    const set = new Set(query.ids)
    base = base.filter((p) => set.has(p.id))
  }
  if (query.category) base = base.filter((p) => p.categoryId === query.category)
  if (query.sub) base = base.filter((p) => fold(p.subcategory) === fold(query.sub ?? '') || fold(p.subcategory).replace(/\s+/g, '-') === query.sub)
  if (query.q) base = base.filter((p) => matchesQuery(p, query.q ?? '', ctx))
  let list = base.map((p) => priceProduct(p, active, ctx.brandName(p.brandId)))
  if (query.campaign) list = list.filter((p) => p.campaign?.slug === query.campaign)
  const facets = facetsOf(list)

  const brands = Array.isArray(query.brand) ? query.brand : query.brand ? [query.brand] : []
  if (brands.length) list = list.filter((p) => brands.includes(p.brandId))
  if (query.minPrice != null) list = list.filter((p) => p.price >= (query.minPrice ?? 0))
  if (query.maxPrice != null) list = list.filter((p) => p.price <= (query.maxPrice ?? Infinity))
  if (query.minRating != null) list = list.filter((p) => p.rating >= (query.minRating ?? 0))
  if (query.freeShipping) list = list.filter((p) => p.freeShipping)
  if (query.inStock) list = list.filter((p) => p.stock > 0)

  const sort = query.sort ?? 'onerilen'
  if (query.q && sort === 'onerilen') {
    const q = query.q
    list.sort((a, b) => relevance(productById.get(b.id)!, q, ctx) - relevance(productById.get(a.id)!, q, ctx))
  } else {
    list.sort(SORTERS[sort])
  }
  // Stokta olmayanlar her zaman sona
  list.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0))

  const limit = Math.min(Math.max(query.limit ?? 24, 1), 60)
  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(Math.max(query.page ?? 1, 1), totalPages)
  const items = list.slice((page - 1) * limit, page * limit).map(toSummary)

  const vocab = [...db.products.map((p) => p.name), ...db.brands.map((b) => b.name), ...db.categories.map((c) => c.name)]
  const correction = query.q && total === 0 ? correctQuery(query.q, db.products, ctx, vocab) : null
  return { items, page, limit, total, totalPages, facets, correction }
}

export function suggest(q: string, limit = 6): SearchSuggestion {
  const words = tokens(q)
  if (!words.length) return { products: [], categories: [], brands: [], total: 0, correction: null }
  const full = fold(q)
  const matched = db.products.filter((p) => matchesQuery(p, q, ctx))
  const top = [...matched]
    .sort((a, b) => relevance(b, q, ctx) - relevance(a, q, ctx))
    .slice(0, limit)
    .map((p) => {
      const pp = priced(p)
      return { id: pp.id, slug: pp.slug, name: pp.name, brandName: pp.brandName, price: pp.price, images: pp.images.slice(0, 1) }
    })
  const catCount = new Map<string, number>()
  matched.forEach((p) => catCount.set(p.categoryId, (catCount.get(p.categoryId) ?? 0) + 1))
  const first = words[0] ?? ''
  const categories = db.categories
    .filter((c) => fold(c.name).split(/[\s&]+/).some((w) => w.startsWith(first)) || catCount.has(c.id))
    .map((c) => ({ id: c.id, name: c.name, count: catCount.get(c.id) ?? c.productCount }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
  const brands = db.brands
    .filter((b) => fold(b.name).startsWith(full) || (full.length >= MID_MIN && fold(b.name).includes(full)))
    .map((b) => ({ id: b.id, name: b.name, count: b.productCount }))
    .slice(0, 3)
  const vocab = [...db.products.map((p) => p.name), ...db.brands.map((b) => b.name), ...db.categories.map((c) => c.name)]
  return {
    products: top,
    categories,
    brands,
    total: matched.length,
    correction: matched.length ? null : correctQuery(q, db.products, ctx, vocab)
  }
}

/** Benzer ürünler: aynı alt kategori > aynı kategori, fiyatı yakın olanlar önce */
export function similar(id: number, limit = 12): ProductSummary[] {
  const p = productById.get(id)
  if (!p) return []
  return db.products
    .filter((x) => x.id !== id && x.categoryId === p.categoryId)
    .sort((a, b) => Number(b.subcategory === p.subcategory) - Number(a.subcategory === p.subcategory) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, limit)
    .map((x) => toSummary(priced(x)))
}
