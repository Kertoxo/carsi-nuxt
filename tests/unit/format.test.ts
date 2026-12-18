import { describe, expect, it } from 'vitest'
import { cartKey, discountPercent, formatCount, formatPrice, groupCardNumber, idFromProductParam, productPath } from '../../utils/format'

describe('formatPrice', () => {
  it('Türk lirası biçimi: binlik nokta, kuruş virgül', () => {
    expect(formatPrice(1299.9)).toBe('1.299,90 TL')
    expect(formatPrice(0)).toBe('0,00 TL')
  })
})

describe('discountPercent', () => {
  it('eski fiyat yoksa ya da düşükse 0', () => {
    expect(discountPercent(100, null)).toBe(0)
    expect(discountPercent(100, 90)).toBe(0)
  })
  it('yuvarlanmış yüzde', () => expect(discountPercent(75, 100)).toBe(25))
})

describe('formatCount', () => {
  it('bin ve milyon kısaltmaları', () => {
    expect(formatCount(950)).toBe('950')
    expect(formatCount(15300)).toBe('15,3B')
    expect(formatCount(2_400_000)).toBe('2,4M')
  })
})

describe('ürün adresi', () => {
  it('productPath ve idFromProductParam birbirinin tersi', () => {
    const path = productPath({ id: 42, slug: 'akilli-saat' })
    expect(path).toBe('/urun/akilli-saat-p-42')
    expect(idFromProductParam(path.replace('/urun/', ''))).toBe(42)
  })
  it('geçersiz parametre null', () => {
    expect(idFromProductParam('akilli-saat')).toBeNull()
    expect(idFromProductParam('x-p-')).toBeNull()
  })
})

describe('cartKey', () => {
  it('varyant sırası anahtarı değiştirmez', () => {
    expect(cartKey(1, { Renk: 'Siyah', Beden: 'M' })).toBe(cartKey(1, { Beden: 'M', Renk: 'Siyah' }))
    expect(cartKey(1, {})).toBe('1')
  })
})

describe('groupCardNumber', () => {
  it('rakam dışını atar, 16 haneyi 4\'lü gruplar', () => {
    expect(groupCardNumber('4242-4242 4242424299')).toBe('4242 4242 4242 4242')
  })
})
