import { describe, expect, it } from 'vitest'
import { fold, tokens } from '../../server-api/src/lib/search'
import { listProducts, suggest } from '../../server-api/src/lib/catalog'

describe('Türkçe katlama', () => {
  it('büyük İ / ı / ş / ğ aynı sayılır', () => {
    expect(fold('KULAKLIK')).toBe('kulaklik')
    expect(fold('  Şişe   Çanta ')).toBe('sise canta')
    expect(tokens('Akıllı-Saat 44mm')).toEqual(['akilli', 'saat', '44mm'])
  })
})

describe('arama', () => {
  it('Türkçe karaktersiz yazım da bulur', () => {
    const a = listProducts({ q: 'kulaklık' })
    const b = listProducts({ q: 'kulaklik' })
    expect(a.total).toBeGreaterThan(0)
    expect(b.total).toBe(a.total)
  })
  it('kelime ortası eşleşme 3+ harfte: "bank" powerbank bulur', () => {
    expect(suggest('bank').products.some((p) => /powerbank/i.test(p.name))).toBe(true)
  })
  it('yazım hatasına öneri: kahev → kahve', () => {
    const r = listProducts({ q: 'kahev' })
    expect(r.total).toBe(0)
    expect(r.correction).toBe('kahve')
  })
})

describe('listeleme', () => {
  it('sayfalama: limit en fazla 60, sayfa sayısı doğru', () => {
    const r = listProducts({ limit: 500, page: 1 })
    expect(r.limit).toBe(60)
    expect(r.items.length).toBeLessThanOrEqual(60)
    expect(r.totalPages).toBe(Math.ceil(r.total / 60))
    // aralık dışı sayfa son sayfaya sabitlenir (boş liste yerine)
    const last = listProducts({ limit: 60, page: r.totalPages + 5 })
    expect(last.page).toBe(r.totalPages)
    expect(last.items.length).toBeGreaterThan(0)
  })
  it('fiyata göre artan sıralama (stokta olanlar önce)', () => {
    const r = listProducts({ sort: 'fiyat-artan', limit: 60 })
    const inStock = r.items.filter((p) => p.stock > 0).map((p) => p.price)
    expect(inStock).toEqual([...inStock].sort((x, y) => x - y))
    const firstOut = r.items.findIndex((p) => p.stock === 0)
    if (firstOut >= 0) expect(r.items.slice(firstOut).every((p) => p.stock === 0)).toBe(true)
  })
  it('marka facet sayıları marka filtresinden önce hesaplanır', () => {
    const all = listProducts({ category: 'elektronik' })
    const one = all.facets.brands[0]!
    const filtered = listProducts({ category: 'elektronik', brand: [one.id] })
    expect(filtered.total).toBe(one.count)
    expect(filtered.facets.brands.length).toBe(all.facets.brands.length)
  })
})
