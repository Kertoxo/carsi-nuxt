// Katalog tipleri — Express API (server-api) ve Nuxt ön yüz aynı tanımları kullanır.

export interface Subcategory {
  slug: string
  name: string
}

export interface Category {
  id: string
  slug: string
  name: string
  order: number
  subcategories: Subcategory[]
  productCount: number
  image: string
}

export interface Brand {
  id: string
  slug: string
  name: string
  categoryIds: string[]
  productCount: number
  rating: number
  followers: number
  description: string
  logoColor: string
}

export interface VariantGroup {
  name: string
  options: string[]
}

export interface SampleReview {
  id: string
  author: string
  rating: number
  text: string
  date: string
}

/** JSON dosyasındaki ham ürün (kampanya uygulanmamış) */
export interface ProductRecord {
  id: number
  slug: string
  name: string
  brandId: string
  categoryId: string
  subcategory: string
  price: number
  oldPrice: number | null
  images: string[]
  rating: number
  reviewCount: number
  stock: number
  seller: string
  sellerRating: number
  freeShipping: boolean
  fastDelivery: boolean
  variants: VariantGroup[]
  specs: Record<string, string>
  description: string
  tags: string[]
  createdAt: string
  soldCount: number
  sampleReviews: SampleReview[]
}

/** Ürüne o an uygulanan kampanya */
export interface AppliedCampaign {
  id: string
  slug: string
  title: string
  badge: string
  percent: number
  endsAt: string
}

/** API'nin döndürdüğü ürün: kampanyalı fiyat sunucuda hesaplanır */
export interface Product extends Omit<ProductRecord, 'sampleReviews'> {
  brandName: string
  /** Kampanya öncesi fiyat */
  basePrice: number
  campaign: AppliedCampaign | null
}

/** Liste/kart görünümü için hafif ürün */
export type ProductSummary = Pick<
  Product,
  'id' | 'slug' | 'name' | 'brandId' | 'brandName' | 'categoryId' | 'price' | 'oldPrice' | 'images' | 'rating' |
  'reviewCount' | 'stock' | 'freeShipping' | 'fastDelivery' | 'campaign'
> & {
  /** Beden/renk gibi seçim gerektiriyor mu (karttan sepete eklerken hızlı önizleme açılır) */
  hasVariants: boolean
}

export interface ProductDetail extends Product {
  sampleReviews: SampleReview[]
  category: Pick<Category, 'id' | 'slug' | 'name'>
  brand: Pick<Brand, 'id' | 'slug' | 'name' | 'rating' | 'followers'>
}

export interface CampaignRule {
  categoryId?: string
  productIds?: number[]
  percent: number
}

export interface Campaign {
  id: string
  slug: string
  title: string
  subtitle: string
  start: string
  end: string
  badge: string
  rules: CampaignRule[]
  colors: { from: string; to: string }
}

export type CampaignStatus = 'aktif' | 'planli' | 'bitti'

export interface CampaignWithStatus extends Campaign {
  status: CampaignStatus
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  cta: string
  link: string
  image: string
  colors: { from: string; to: string }
}

export interface ShippingOption {
  id: string
  name: string
  description: string
  price: number
  freeOver: number | null
  etaDays: [number, number]
}

export interface StaticPage {
  title: string
  description: string
  sections: { heading: string; body: string }[]
}

export interface FaqItem {
  group: string
  q: string
  a: string
}

export interface Coupon {
  code: string
  title: string
  type: 'percent' | 'amount' | 'shipping'
  value: number
  maxDiscount?: number
  minTotal: number
  firstOrder?: boolean
  start?: string
  end?: string
}

/** Şans çarkı dilimi (görünüşte eşit, olasılık = weight / toplam ağırlık) */
export interface WheelSlice {
  id: string
  label: string
  sub: string
  color: string
  text?: string
  weight: number
  reward: Omit<Coupon, 'code'> | null
}

export interface WheelConfig {
  daysValid: number
  slices: WheelSlice[]
}
