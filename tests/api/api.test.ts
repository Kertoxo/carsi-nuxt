// Express uygulaması geçici portta açılır; Firebase yapılandırılmadığı için sipariş uçlarının
// kimlik doğrulama / yapılandırma hatalarını doğru döndürdüğü de sınanır.
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../../server-api/src/index'
import type { ApiError, ProductListResponse, Quote, SearchSuggestion } from '../../types/api'
import type { ProductDetail, ProductSummary } from '../../types/catalog'
import type { WheelState } from '../../types/user'

let server: Server
let base = ''
beforeAll(async () => {
  delete process.env.FIREBASE_PROJECT_ID
  server = createApp().listen(0)
  await new Promise<void>((r) => server.once('listening', () => r()))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`
})
afterAll(() => new Promise<void>((r) => server.close(() => r())))

// Yanıt gövdesi: başarıda { data: T }, hatada { error }. Her çağrıda beklenen veri tipi verilir (any yok).
type Body<T> = { data: T; error: ApiError['error'] }
async function get<T = unknown>(path: string): Promise<{ status: number; body: Body<T> }> {
  const res = await fetch(base + path)
  return { status: res.status, body: (await res.json()) as Body<T> }
}
async function post<T = unknown>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<{ status: number; body: Body<T> }> {
  const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })
  return { status: res.status, body: (await res.json()) as Body<T> }
}

describe('katalog uçları', () => {
  it('GET /health', async () => {
    const r = await get<{ ok: boolean }>('/health')
    expect(r.status).toBe(200)
    expect(r.body.data.ok).toBe(true)
  })
  it('GET /products filtre + sıralama + sayfalama', async () => {
    const r = await get<ProductListResponse>('/products?category=elektronik&sort=fiyat-azalan&limit=5&page=1')
    expect(r.status).toBe(200)
    expect(r.body.data.items).toHaveLength(5)
    const prices = r.body.data.items.map((p) => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => b - a))
    expect(r.body.data.items.every((p: ProductSummary) => p.categoryId === 'elektronik')).toBe(true)
  })
  it('geçersiz sıralama 400 VALIDATION', async () => {
    const r = await get('/products?sort=rastgele')
    expect(r.status).toBe(400)
    expect(r.body.error.code).toBe('VALIDATION')
  })
  it('ürün detayı ve 404', async () => {
    expect((await get<ProductDetail>('/products/1')).body.data.id).toBe(1)
    const r = await get('/products/999999')
    expect(r.status).toBe(404)
    expect(r.body.error.code).toBe('NOT_FOUND')
  })
  it('kategoriler, markalar, kampanyalar, bannerlar dolu', async () => {
    for (const p of ['/categories', '/brands', '/campaigns', '/banners']) {
      const r = await get<unknown[]>(p)
      expect(r.status, p).toBe(200)
      expect(r.body.data.length, p).toBeGreaterThan(0)
    }
  })
  it('arama önerisi ve düzeltme', async () => {
    expect((await get<SearchSuggestion>('/search/suggest?q=bank')).body.data.products.length).toBeGreaterThan(0)
    expect((await get<ProductListResponse>('/search?q=kahev')).body.data.correction).toBe('kahve')
  })
  it('bilinmeyen uç 404', async () => {
    const r = await get('/yok-boyle-bir-uc')
    expect(r.status).toBe(404)
  })
})

describe('sepet ve sipariş uçları', () => {
  it('POST /cart/quote istemcinin fiyatını yok sayar', async () => {
    const r = await post<Quote>('/cart/quote', { items: [{ productId: 1, quantity: 1, variant: {}, price: 1 }] })
    expect(r.status).toBe(200)
    expect(r.body.data.lines[0]!.unitPrice).toBeGreaterThan(1)
  })
  it('bozuk JSON 400', async () => {
    const r = await post('/cart/quote', '{bozuk')
    expect(r.status).toBe(400)
  })
  it('POST /orders giriş olmadan 401', async () => {
    const r = await post('/orders', { items: [{ productId: 1, quantity: 1, variant: {} }] })
    expect(r.status).toBe(401)
    expect(r.body.error.code).toBe('UNAUTHORIZED')
  })
  it('POST /reviews giriş olmadan 401', async () => {
    expect((await post('/reviews', { productId: 1, rating: 5, text: 'çok güzel bir ürün' })).status).toBe(401)
  })
  it('POST /contact sunucu doğrulaması', async () => {
    expect((await post('/contact', { name: 'M', email: 'x', subject: 'Sipariş', message: 'kısa' })).status).toBe(400)
    const ok = await post<{ ticket: string }>('/contact', { name: 'Mert', email: 'mert@ornek.com', subject: 'Sipariş', message: 'Siparişim hakkında bilgi almak istiyorum.' })
    expect(ok.status).toBe(201)
    expect(ok.body.data.ticket).toMatch(/^TLP\d+$/)
  })
})

describe('şans çarkı uçları', () => {
  it('GET /wheel misafire dilimleri verir, canSpin null', async () => {
    const r = await get<WheelState>('/wheel')
    expect(r.status).toBe(200)
    expect(r.body.data.slices.length).toBeGreaterThan(0)
    expect(r.body.data.canSpin).toBeNull()
  })
  it('POST /wheel/spin giriş olmadan 401', async () => {
    expect((await post('/wheel/spin', {})).status).toBe(401)
  })
})
