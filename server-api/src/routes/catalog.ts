// Katalog uçları (hepsi GET, herkese açık).
import { Router } from 'express'
import type { ApiResponse, HomeResponse, ProductListResponse, SearchSuggestion } from '../../../types/api'
import type {
  Banner, Brand, CampaignWithStatus, Category, FaqItem, ProductDetail, ProductSummary, ShippingOption, StaticPage
} from '../../../types/catalog'
import { db } from '../data'
import { detail, listProducts, priced, similar, suggest, toSummary } from '../lib/catalog'
import { notFound } from '../lib/errors'
import { num, productQuery, str } from '../lib/params'
import { withStatus } from '../lib/pricing'
import { POPULAR_SEARCHES } from '../lib/search'

export const catalog = Router()

// 1. Ana sayfa: banner'lar, kategoriler, ürün rafları
catalog.get('/home', (_req, res) => {
  const now = new Date()
  const top = (list: ReturnType<typeof listProducts>): ProductSummary[] => list.items
  const flash = db.campaigns.find((c) => c.id === 'flas-urunler')
  const body: ApiResponse<HomeResponse> = {
    data: {
      banners: db.banners,
      categories: db.categories,
      campaigns: db.campaigns.map((c) => withStatus(c, now)).filter((c) => c.status === 'aktif'),
      brands: [...db.brands].sort((a, b) => b.followers - a.followers).slice(0, 12),
      sections: [
        { id: 'flas', title: 'Flaş Ürünler', link: `/kampanya/${flash?.slug ?? 'flas-urunler'}`, products: top(listProducts({ campaign: flash?.slug, limit: 12 }, now)) },
        { id: 'cok-satan', title: 'Çok Satanlar', link: '/arama?sort=en-cok-satan', products: top(listProducts({ sort: 'en-cok-satan', limit: 12, inStock: true }, now)) },
        { id: 'elektronik', title: 'Elektronikte Fırsatlar', link: '/kategori/elektronik', products: top(listProducts({ category: 'elektronik', limit: 12 }, now)) },
        { id: 'yeni', title: 'Yeni Gelenler', link: '/arama?sort=en-yeni', products: top(listProducts({ sort: 'en-yeni', limit: 12 }, now)) },
        { id: 'market', title: 'Süpermarket', link: '/kategori/supermarket', products: top(listProducts({ category: 'supermarket', limit: 12 }, now)) }
      ]
    }
  }
  res.json(body)
})

// 2. Ürün listesi — filtre, sıralama, sayfalama
catalog.get('/products', (req, res) => {
  const body: ApiResponse<ProductListResponse> = { data: listProducts(productQuery(req.query)) }
  res.json(body)
})

// 3. Ürün detayı
catalog.get('/products/:id', (req, res) => {
  const p = detail(Number(req.params.id))
  if (!p) throw notFound('Ürün')
  const body: ApiResponse<ProductDetail> = { data: p }
  res.json(body)
})

// 4. Benzer ürünler
catalog.get('/products/:id/similar', (req, res) => {
  const body: ApiResponse<ProductSummary[]> = { data: similar(Number(req.params.id), num(req.query, 'limit', { min: 1, max: 24, int: true }) ?? 12) }
  res.json(body)
})

// 5. Kategoriler
catalog.get('/categories', (_req, res) => {
  const body: ApiResponse<Category[]> = { data: db.categories }
  res.json(body)
})

// 6. Kategori detayı
catalog.get('/categories/:slug', (req, res) => {
  const c = db.categories.find((x) => x.slug === req.params.slug)
  if (!c) throw notFound('Kategori')
  const body: ApiResponse<Category> = { data: c }
  res.json(body)
})

// 7. Markalar
catalog.get('/brands', (_req, res) => {
  const body: ApiResponse<Brand[]> = { data: db.brands }
  res.json(body)
})

// 8. Marka detayı
catalog.get('/brands/:slug', (req, res) => {
  const b = db.brands.find((x) => x.slug === req.params.slug)
  if (!b) throw notFound('Marka')
  const body: ApiResponse<Brand> = { data: b }
  res.json(body)
})

// 9. Kampanyalar (durumlarıyla)
catalog.get('/campaigns', (_req, res) => {
  const now = new Date()
  const body: ApiResponse<CampaignWithStatus[]> = { data: db.campaigns.map((c) => withStatus(c, now)) }
  res.json(body)
})

// 10. Kampanya detayı
catalog.get('/campaigns/:slug', (req, res) => {
  const c = db.campaigns.find((x) => x.slug === req.params.slug)
  if (!c) throw notFound('Kampanya')
  const body: ApiResponse<CampaignWithStatus> = { data: withStatus(c, new Date()) }
  res.json(body)
})

// 11. Banner'lar
catalog.get('/banners', (_req, res) => {
  const body: ApiResponse<Banner[]> = { data: db.banners }
  res.json(body)
})

// 12. Arama (ürün listesiyle aynı parametreler + q zorunlu)
catalog.get('/search', (req, res) => {
  const query = productQuery(req.query)
  const body: ApiResponse<ProductListResponse> = { data: listProducts(query) }
  res.json(body)
})

// 13. Arama önerileri (arama kutusu)
catalog.get('/search/suggest', (req, res) => {
  const q = str(req.query, 'q', 80) ?? ''
  const body: ApiResponse<SearchSuggestion & { popular: string[] }> = { data: { ...suggest(q), popular: POPULAR_SEARCHES } }
  res.json(body)
})

// 14. Kargo seçenekleri
catalog.get('/shipping-options', (_req, res) => {
  const body: ApiResponse<ShippingOption[]> = { data: db.shipping }
  res.json(body)
})

// 15. Statik sayfa içerikleri (hakkımızda, gizlilik…)
catalog.get('/pages/:slug', (req, res) => {
  const page = db.pages[String(req.params.slug)]
  if (!page) throw notFound('Sayfa')
  const body: ApiResponse<StaticPage> = { data: page }
  res.json(body)
})

// 16. Sıkça sorulan sorular
catalog.get('/faq', (_req, res) => {
  const body: ApiResponse<FaqItem[]> = { data: db.faq }
  res.json(body)
})

// 17. Toplu ürün özeti (favoriler / son bakılanlar için) — ?ids=1,2,3
catalog.get('/products-by-ids', (req, res) => {
  const ids = String(req.query.ids ?? '').split(',').map(Number).filter(Number.isInteger).slice(0, 60)
  const list = ids.map((id) => db.products.find((p) => p.id === id)).filter((p) => p !== undefined).map((p) => toSummary(priced(p)))
  const body: ApiResponse<ProductSummary[]> = { data: list }
  res.json(body)
})
