// Sepet teklifi: fiyatı, kampanyayı, kuponu ve kargoyu SUNUCU hesaplar. İstemcinin gönderdiği fiyata bakılmaz.
import type { CartLineInput, Quote, QuoteLine } from '../../../types/api'
import type { Coupon } from '../../../types/catalog'
import type { PersonalCoupon } from '../../../types/user'
import { db, productById } from '../data'
import { priced } from './catalog'
import { round2 } from './pricing'

export const MAX_QTY = 10

/** Kupon kodu büyütülürken en-US kullanılır: Türkçe büyütmede "hosgeldin" -> "HOSGELDİN" olur ve eşleşmez */
export const normalizeCode = (code: string): string => code.trim().toLocaleUpperCase('en-US')

export interface CouponContext {
  /** Kullanıcının daha önce (iptal edilmemiş) siparişi var mı — HOSGELDIN gibi ilk sipariş kuponları için */
  hasOrders: boolean
  /** Koda karşılık gelen, bu kullanıcıya ait kişisel kupon (çark). Sunucu Firestore'dan okuyup verir. */
  personal?: PersonalCoupon | null
}

export function checkCoupon(code: string, subtotal: number, now: Date, cctx: CouponContext): { coupon: Coupon } | { error: string } {
  const norm = normalizeCode(code)
  const p = cctx.personal
  if (p && p.code === norm) {
    if (p.used) return { error: 'Bu kupon daha önce kullanıldı' }
    if (now >= new Date(p.expiresAt)) return { error: 'Kuponun süresi doldu' }
    if (subtotal < p.minTotal) return { error: `Bu kupon ${p.minTotal} TL ve üzeri sepetlerde geçerli` }
    return { coupon: p }
  }
  const c = db.coupons.find((x) => x.code === norm)
  // Var olmayan ile süresi dolmuş/başlamamış aynı mesajı alır: kupon listesi dışarı sızmasın
  if (!c || (c.start && now < new Date(c.start)) || (c.end && now >= new Date(c.end))) return { error: 'Kupon bulunamadı' }
  if (c.firstOrder && cctx.hasOrders) return { error: 'Bu kupon yalnızca ilk siparişte geçerli' }
  if (subtotal < c.minTotal) return { error: `Bu kupon ${c.minTotal} TL ve üzeri sepetlerde geçerli` }
  return { coupon: c }
}

export function quote(items: CartLineInput[], couponCode: string | undefined, shippingId: string | undefined, cctx: CouponContext, now = new Date()): Quote {
  const lines: QuoteLine[] = []
  for (const it of items) {
    const raw = productById.get(it.productId)
    if (!raw) continue
    const p = priced(raw, now)
    const quantity = Math.min(Math.max(Math.floor(it.quantity), 1), MAX_QTY)
    lines.push({
      productId: p.id,
      name: p.name,
      brandName: p.brandName,
      image: p.images[0] ?? '',
      variant: it.variant,
      quantity,
      unitPrice: p.price,
      oldUnitPrice: p.oldPrice,
      lineTotal: round2(p.price * quantity),
      campaignBadge: p.campaign?.badge ?? null,
      available: p.stock >= quantity,
      stock: p.stock
    })
  }
  const okLines = lines.filter((l) => l.available)
  const subtotal = round2(okLines.reduce((s, l) => s + l.lineTotal, 0))
  const campaignSavings = round2(okLines.reduce((s, l) => s + Math.max(0, ((l.oldUnitPrice ?? l.unitPrice) - l.unitPrice) * l.quantity), 0))

  const ship = db.shipping.find((s) => s.id === shippingId) ?? db.shipping[0]!
  // Sepetteki tüm ürünler "Kargo Bedava" ise standart kargo ücretsizdir (ürün sayfasındaki rozetle tutarlı)
  const allFreeShipping = okLines.length > 0 && okLines.every((l) => productById.get(l.productId)?.freeShipping === true)
  const freeByProducts = allFreeShipping && ship.id === 'standart'
  let shippingFee = freeByProducts || (ship.freeOver != null && subtotal >= ship.freeOver) ? 0 : ship.price
  const freeShippingRemaining = !freeByProducts && ship.freeOver != null ? Math.max(0, round2(ship.freeOver - subtotal)) : 0

  let couponDiscount = 0
  let coupon: Quote['coupon'] = null
  let couponError: string | null = null
  if (couponCode) {
    const r = checkCoupon(couponCode, subtotal, now, cctx)
    if ('error' in r) couponError = r.error
    else {
      const c = r.coupon
      coupon = { code: c.code, title: c.title }
      if (c.type === 'percent') couponDiscount = Math.min(round2((subtotal * c.value) / 100), c.maxDiscount ?? Infinity)
      else if (c.type === 'amount') couponDiscount = Math.min(c.value, subtotal)
      else shippingFee = 0
    }
  }
  if (!okLines.length) shippingFee = 0
  const total = round2(Math.max(0, subtotal - couponDiscount) + shippingFee)
  return { lines, subtotal, campaignSavings, couponDiscount, coupon, couponError, shippingFee, shippingId: ship.id, freeShippingRemaining, total }
}
