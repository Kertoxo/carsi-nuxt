// API sözleşmesi: Express uçlarının istek parametreleri ve yanıt zarfları.
import type { Banner, Brand, CampaignWithStatus, Category, ProductSummary } from './catalog'

/** Tüm başarılı yanıtlar bu zarfla döner */
export interface ApiResponse<T> {
  data: T
}

/** Hata yanıtı: tutarlı hata kodları (README > API) */
export interface ApiError {
  error: {
    code: ApiErrorCode
    message: string
    details?: Record<string, string>
  }
}

export type ApiErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'UNAUTHORIZED'
  | 'OUT_OF_STOCK'
  | 'PRICE_CHANGED'
  | 'COUPON_INVALID'
  | 'RATE_LIMIT'
  | 'CONFIG'
  | 'INTERNAL'

export interface Paginated<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type SortKey = 'onerilen' | 'fiyat-artan' | 'fiyat-azalan' | 'en-yeni' | 'en-cok-satan' | 'en-cok-degerlendirilen'

/** GET /api/products sorgu parametreleri */
export interface ProductQuery {
  q?: string
  category?: string
  sub?: string
  brand?: string | string[]
  minPrice?: number
  maxPrice?: number
  minRating?: number
  freeShipping?: boolean
  inStock?: boolean
  campaign?: string
  ids?: number[]
  sort?: SortKey
  page?: number
  limit?: number
}

export interface Facets {
  brands: { id: string; name: string; count: number }[]
  categories: { id: string; name: string; count: number }[]
  price: { min: number; max: number }
}

export interface ProductListResponse extends Paginated<ProductSummary> {
  facets: Facets
  /** Sonuç yoksa yazım düzeltmesi ("kahev" -> "kahve") */
  correction: string | null
}

export interface SearchSuggestion {
  products: Pick<ProductSummary, 'id' | 'slug' | 'name' | 'brandName' | 'price' | 'images'>[]
  categories: { id: string; name: string; count: number }[]
  brands: { id: string; name: string; count: number }[]
  total: number
  correction: string | null
}

export interface HomeSection {
  id: string
  title: string
  link: string
  products: ProductSummary[]
}

export interface HomeResponse {
  banners: Banner[]
  categories: Category[]
  sections: HomeSection[]
  campaigns: CampaignWithStatus[]
  brands: Brand[]
}

/** POST /api/cart/quote ve POST /api/orders için sepet satırı */
export interface CartLineInput {
  productId: number
  quantity: number
  variant: Record<string, string>
}

export interface QuoteRequest {
  items: CartLineInput[]
  couponCode?: string
  shippingId?: string
}

export interface QuoteLine {
  productId: number
  name: string
  brandName: string
  image: string
  variant: Record<string, string>
  quantity: number
  unitPrice: number
  oldUnitPrice: number | null
  lineTotal: number
  campaignBadge: string | null
  available: boolean
  stock: number
}

export interface Quote {
  lines: QuoteLine[]
  subtotal: number
  campaignSavings: number
  couponDiscount: number
  coupon: { code: string; title: string } | null
  couponError: string | null
  shippingFee: number
  shippingId: string
  freeShippingRemaining: number
  total: number
}
