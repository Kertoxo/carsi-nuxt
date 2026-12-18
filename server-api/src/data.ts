// JSON veri dosyalarını açılışta belleğe (RAM) yükler. Stok değişiklikleri yalnızca bellekte tutulur;
// sunucu yeniden başlatılınca JSON'daki başlangıç değerlerine döner (gereksinim: veritabanı şart değil).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner, Brand, Campaign, Category, Coupon, FaqItem, WheelConfig, ProductRecord, ShippingOption, StaticPage
} from '../../types/catalog'

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')

function load<T>(file: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8')) as T
}

export const db = {
  products: load<ProductRecord[]>('products.json'),
  categories: load<Category[]>('categories.json'),
  brands: load<Brand[]>('brands.json'),
  campaigns: load<Campaign[]>('campaigns.json'),
  banners: load<Banner[]>('banners.json'),
  coupons: load<Coupon[]>('coupons.json'),
  shipping: load<ShippingOption[]>('shipping.json'),
  pages: load<Record<string, StaticPage>>('pages.json'),
  faq: load<FaqItem[]>('faq.json'),
  wheel: load<WheelConfig>('wheel.json')
}

export const brandById = new Map(db.brands.map((b) => [b.id, b]))
export const categoryById = new Map(db.categories.map((c) => [c.id, c]))
export const productById = new Map(db.products.map((p) => [p.id, p]))
