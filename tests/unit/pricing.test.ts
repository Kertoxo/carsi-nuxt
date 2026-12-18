import { describe, expect, it } from 'vitest'
import type { Campaign, ProductRecord } from '../../types/catalog'
import { activeCampaigns, bestCampaign, campaignStatus, priceProduct } from '../../server-api/src/lib/pricing'

const camp = (over: Partial<Campaign>): Campaign => ({
  id: 'c', slug: 'c', title: 'Test', subtitle: '', badge: 'Test', colors: { from: '#000', to: '#fff' },
  start: '2026-12-01T00:00:00+03:00', end: '2027-01-01T00:00:00+03:00', rules: [], ...over
})
const product = (over: Partial<ProductRecord> = {}): ProductRecord => ({
  id: 1, slug: 'urun', name: 'Ürün', brandId: 'b', categoryId: 'elektronik', subcategory: 'x', price: 1000, oldPrice: null,
  images: [], rating: 4, reviewCount: 1, stock: 5, seller: 's', sellerRating: 9, freeShipping: false, fastDelivery: false,
  description: '', specs: {}, tags: [], variants: [], sampleReviews: [], createdAt: '2026-01-01', soldCount: 0, ...over
})

describe('kampanya durumu', () => {
  const c = camp({})
  it('başlamadan önce planlı, bitişte bitti (bitiş anı dahil değil)', () => {
    expect(campaignStatus(c, new Date('2026-11-30T23:59:00+03:00'))).toBe('planli')
    expect(campaignStatus(c, new Date('2026-12-15T12:00:00+03:00'))).toBe('aktif')
    expect(campaignStatus(c, new Date('2027-01-01T00:00:00+03:00'))).toBe('bitti')
  })
  it('activeCampaigns yalnızca aktifleri döndürür', () => {
    const later = camp({ id: 'l', start: '2027-01-05T00:00:00+03:00', end: '2027-01-12T00:00:00+03:00' })
    expect(activeCampaigns([c, later], new Date('2026-12-19')).map((x) => x.id)).toEqual(['c'])
  })
})

describe('en iyi kampanya', () => {
  it('birden fazla kampanya uyarsa en yüksek indirim, toplanmaz', () => {
    const a = camp({ id: 'a', rules: [{ categoryId: 'elektronik', percent: 15 }] })
    const b = camp({ id: 'b', rules: [{ productIds: [1], percent: 30 }] })
    expect(bestCampaign(product(), [a, b])?.percent).toBe(30)
    expect(bestCampaign(product({ id: 2 }), [a, b])?.percent).toBe(15)
  })
  it('uymayan ürün kampanyasız', () => {
    expect(bestCampaign(product({ categoryId: 'kitap-kirtasiye' }), [camp({ rules: [{ categoryId: 'elektronik', percent: 15 }] })])).toBeNull()
  })
})

describe('priceProduct', () => {
  const active = [camp({ rules: [{ categoryId: 'elektronik', percent: 20 }] })]
  it('kampanyalı fiyat, üstü çizili fiyat kampanya öncesi fiyat', () => {
    const p = priceProduct(product(), active, 'Marka')
    expect(p.price).toBe(800)
    expect(p.oldPrice).toBe(1000)
    expect(p.campaign?.percent).toBe(20)
  })
  it('liste fiyatı daha yüksekse üstü çizili fiyat liste fiyatı kalır', () => {
    expect(priceProduct(product({ oldPrice: 1500 }), active, 'Marka').oldPrice).toBe(1500)
  })
  it('kuruş yuvarlaması', () => {
    expect(priceProduct(product({ price: 99.99 }), active, 'Marka').price).toBe(79.99)
  })
  it('örnek yorumlar özet üründe taşınmaz', () => {
    expect('sampleReviews' in priceProduct(product(), [], 'Marka')).toBe(false)
  })
})
