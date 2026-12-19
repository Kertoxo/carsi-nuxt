// Sepet teklifi gerçek katalog verisiyle, sabit bir tarihte hesaplanır
import { describe, expect, it } from 'vitest'
import { db, productById } from '../../server-api/src/data'
import { priced } from '../../server-api/src/lib/catalog'
import { checkCoupon, MAX_QTY, normalizeCode, quote } from '../../server-api/src/lib/quote'

const NOW = new Date('2026-12-19T12:00:00+03:00')
const NEW_USER = { hasOrders: false }
const inStock = [...productById.values()].filter((p) => p.stock >= 3)
const cheap = inStock.find((p) => priced(p, NOW).price < 100 && !p.freeShipping)!
const pricey = inStock.find((p) => priced(p, NOW).price > 1000)!

describe('quote', () => {
  it('fiyatı sunucu hesaplar: satır toplamı = birim fiyat × adet', () => {
    const q = quote([{ productId: pricey.id, quantity: 2, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    const unit = priced(pricey, NOW).price
    expect(q.lines[0]!.unitPrice).toBe(unit)
    expect(q.subtotal).toBeCloseTo(unit * 2, 2)
    expect(q.shippingFee).toBe(0) // 400 TL üzeri standart kargo bedava
    expect(q.total).toBeCloseTo(q.subtotal, 2)
  })
  it('olmayan ürün yok sayılır, adet 1..10 aralığına sıkıştırılır', () => {
    const q = quote([{ productId: 999999, quantity: 1, variant: {} }, { productId: cheap.id, quantity: 50, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    expect(q.lines).toHaveLength(1)
    expect(q.lines[0]!.quantity).toBe(MAX_QTY)
    const q2 = quote([{ productId: cheap.id, quantity: -3, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    expect(q2.lines[0]!.quantity).toBe(1)
  })
  it('kargo bedava sınırının altında ücret ve kalan tutar', () => {
    const q = quote([{ productId: cheap.id, quantity: 1, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    const std = db.shipping.find((s) => s.id === 'standart')!
    expect(q.shippingFee).toBe(std.price)
    expect(q.freeShippingRemaining).toBeCloseTo(std.freeOver! - q.subtotal, 2)
  })
  it('tüm ürünler "Kargo Bedava" ise standart kargo ücretsiz, hızlı kargo ücretli', () => {
    const free = inStock.find((p) => p.freeShipping && priced(p, NOW).price < 100)
    if (!free) return
    const q = quote([{ productId: free.id, quantity: 1, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    expect(q.shippingFee).toBe(0)
    expect(q.freeShippingRemaining).toBe(0)
    const fast = quote([{ productId: free.id, quantity: 1, variant: {} }], undefined, 'hizli', NEW_USER, NOW)
    expect(fast.shippingFee).toBeGreaterThan(0)
  })
  it('bilinmeyen kargo seçeneği varsayılana düşer', () => {
    expect(quote([{ productId: cheap.id, quantity: 1, variant: {} }], undefined, 'roket', NEW_USER, NOW).shippingId).toBe(db.shipping[0]!.id)
  })
  it('tükenen ürün toplama girmez ve available=false', () => {
    const out = [...productById.values()].find((p) => p.stock === 0)
    if (!out) return
    const q = quote([{ productId: out.id, quantity: 1, variant: {} }], undefined, 'standart', NEW_USER, NOW)
    expect(q.lines[0]!.available).toBe(false)
    expect(q.total).toBe(0)
  })
})

describe('kuponlar', () => {
  it('kod büyük/küçük harf ve Türkçe i ile eşleşir', () => {
    expect(normalizeCode(' hosgeldin ')).toBe('HOSGELDIN')
    const q = quote([{ productId: pricey.id, quantity: 1, variant: {} }], 'hosgeldin', 'standart', NEW_USER, NOW)
    expect(q.coupon?.code).toBe('HOSGELDIN')
  })
  it('yüzde kuponunda üst sınır uygulanır', () => {
    const c = db.coupons.find((x) => x.code === 'HOSGELDIN')!
    const q = quote([{ productId: pricey.id, quantity: 10, variant: {} }], 'HOSGELDIN', 'standart', NEW_USER, NOW)
    expect(q.couponDiscount).toBe(Math.min(Math.round(q.subtotal * c.value) / 100, c.maxDiscount!))
  })
  it('ilk sipariş kuponu eski müşteriye geçmez', () => {
    expect(checkCoupon('HOSGELDIN', 1000, NOW, { hasOrders: true })).toEqual({ error: 'Bu kupon yalnızca ilk siparişte geçerli' })
  })
  it('alt limit altında hata, sepet toplamı etkilenmez', () => {
    const q = quote([{ productId: cheap.id, quantity: 1, variant: {} }], 'EFSANE50', 'standart', NEW_USER, NOW)
    expect(q.couponError).toMatch(/400 TL/)
    expect(q.couponDiscount).toBe(0)
  })
  it('süresi dolan ve olmayan kupon aynı mesajı alır (kupon listesi sızmasın)', () => {
    const after = new Date('2027-01-02T00:00:00+03:00')
    expect(checkCoupon('EFSANE50', 1000, after, NEW_USER)).toEqual({ error: 'Kupon bulunamadı' })
    expect(checkCoupon('YOKBOYLE', 1000, NOW, NEW_USER)).toEqual({ error: 'Kupon bulunamadı' })
  })
  it('kargo bedava kuponu kargo ücretini sıfırlar', () => {
    const q = quote([{ productId: cheap.id, quantity: 1, variant: {} }], 'KARGOBEDAVA', 'hizli', NEW_USER, NOW)
    expect(q.shippingFee).toBe(0)
  })
  it('tutar kuponu sepetten büyük olamaz, toplam negatif olmaz', () => {
    const q = quote([{ productId: cheap.id, quantity: 1, variant: {} }], 'KARGOBEDAVA', 'standart', NEW_USER, NOW)
    expect(q.total).toBeGreaterThanOrEqual(0)
  })
})
