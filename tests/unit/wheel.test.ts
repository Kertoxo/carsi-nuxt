import { describe, expect, it } from 'vitest'
import { db } from '../../server-api/src/data'
import { checkCoupon } from '../../server-api/src/lib/quote'
import { couponCode, dayKey, nextMidnight, pickSlice } from '../../server-api/src/lib/wheel'
import type { PersonalCoupon } from '../../types/user'

const slices = db.wheel.slices
const total = slices.reduce((s, x) => s + x.weight, 0)

describe('çark seçimi', () => {
  it('ağırlık aralıkları dilimlere doğru eşlenir', () => {
    expect(pickSlice(slices, 0)).toBe(0)
    expect(pickSlice(slices, slices[0]!.weight - 1)).toBe(0)
    expect(pickSlice(slices, slices[0]!.weight)).toBe(1)
    expect(pickSlice(slices, total - 1)).toBe(slices.length - 1)
  })
  it('10.000 çevirmede dağılım ağırlıklara yakın', () => {
    const counts = new Array<number>(slices.length).fill(0)
    for (let i = 0; i < 10_000; i++) counts[pickSlice(slices)]!++
    slices.forEach((s, i) => expect(Math.abs(counts[i]! / 10_000 - s.weight / total)).toBeLessThan(0.025))
  })
  it('kupon kodu biçimi, karışan harf yok', () => {
    for (let i = 0; i < 50; i++) expect(couponCode()).toMatch(/^CARK-[2-9A-HJ-NP-Z]{6}$/)
  })
})

describe('günde bir kuralı (İstanbul saati)', () => {
  it('UTC 21:30 İstanbul\'da ertesi gün', () => {
    expect(dayKey(new Date('2026-12-19T20:59:00Z'))).toBe('2026-12-19')
    expect(dayKey(new Date('2026-12-19T21:00:00Z'))).toBe('2026-12-20')
  })
  it('sonraki gece yarısı İstanbul 00:00 = UTC 21:00', () => {
    expect(nextMidnight(new Date('2026-12-19T10:00:00Z')).toISOString()).toBe('2026-12-19T21:00:00.000Z')
  })
})

describe('kişisel kupon', () => {
  const NOW = new Date('2026-12-19T12:00:00+03:00')
  const mine: PersonalCoupon = {
    code: 'CARK-ABCDEF', title: 'Çark: 50 TL', type: 'amount', value: 50, minTotal: 500,
    uid: 'u1', createdAt: '2026-12-18T10:00:00Z', expiresAt: '2026-12-25T10:00:00Z', used: false, usedOrderId: null
  }
  it('sahibine verildiğinde geçerli (küçük harfle yazılsa da)', () => {
    expect(checkCoupon('cark-abcdef', 600, NOW, { hasOrders: true, personal: mine })).toEqual({ coupon: mine })
  })
  it('kişisel kupon verilmezse (başkasının kodu) bulunamadı', () => {
    expect(checkCoupon('CARK-ABCDEF', 600, NOW, { hasOrders: true, personal: null })).toEqual({ error: 'Kupon bulunamadı' })
  })
  it('kullanılmış, süresi dolmuş, alt limit', () => {
    expect(checkCoupon('CARK-ABCDEF', 600, NOW, { hasOrders: false, personal: { ...mine, used: true } })).toEqual({ error: 'Bu kupon daha önce kullanıldı' })
    expect(checkCoupon('CARK-ABCDEF', 600, new Date('2026-12-26'), { hasOrders: false, personal: mine })).toEqual({ error: 'Kuponun süresi doldu' })
    expect(checkCoupon('CARK-ABCDEF', 100, NOW, { hasOrders: false, personal: mine })).toEqual({ error: 'Bu kupon 500 TL ve üzeri sepetlerde geçerli' })
  })
})
