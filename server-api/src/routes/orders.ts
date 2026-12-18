// Sepet teklifi ve sipariş uçları.
// Sipariş: fiyat istemciden alınmaz; Express JSON katalogdan yeniden hesaplar, stok düşer (RAM),
// sipariş firebase-admin ile Firestore'a yazılır. İstemcinin orders koleksiyonuna yazma izni yoktur (firestore.rules).
import { Router } from 'express'
import type { Timestamp } from 'firebase-admin/firestore'
import type { ApiResponse, CartLineInput, Quote } from '../../../types/api'
import type { AddressInput, Order, PersonalCoupon } from '../../../types/user'
import { db, productById } from '../data'
import { adminDb, verifyUser } from '../firebase'
import { HttpError } from '../lib/errors'
import { MAX_QTY, normalizeCode, quote } from '../lib/quote'

export const orders = Router()

function parseItems(body: unknown): CartLineInput[] {
  const raw = (body as { items?: unknown })?.items
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) throw new HttpError('VALIDATION', 'Sepet boş veya geçersiz')
  return raw.map((x: unknown, i) => {
    const o = x as Partial<CartLineInput>
    const productId = Number(o.productId)
    const quantity = Number(o.quantity)
    if (!Number.isInteger(productId) || !productById.has(productId)) throw new HttpError('VALIDATION', `${i + 1}. satırdaki ürün bulunamadı`)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) throw new HttpError('VALIDATION', `Adet 1–${MAX_QTY} arasında olmalı`)
    const variant: Record<string, string> = {}
    if (o.variant && typeof o.variant === 'object') {
      for (const [k, v] of Object.entries(o.variant)) if (typeof v === 'string') variant[k.slice(0, 30)] = v.slice(0, 40)
    }
    return { productId, quantity, variant }
  })
}

/** Çark kuponu: yalnızca sahibine aitse döner (başkasının kodu "bulunamadı" sayılır) */
const couponTimes = new WeakMap<PersonalCoupon, Timestamp>()
async function personalCoupon(uid: string, code: unknown): Promise<PersonalCoupon | null> {
  if (typeof code !== 'string' || !normalizeCode(code).startsWith('CARK-')) return null
  const snap = await adminDb().collection('coupons').doc(normalizeCode(code)).get()
  const c = snap.exists ? (snap.data() as PersonalCoupon) : null
  if (!c || c.uid !== uid) return null
  if (snap.updateTime) couponTimes.set(c, snap.updateTime)
  return c
}

async function userHasOrders(uid: string): Promise<boolean> {
  const snap = await adminDb().collection('orders').where('uid', '==', uid).limit(5).get()
  return snap.docs.some((d) => d.get('status') !== 'İptal Edildi')
}

// 18. POST /api/cart/quote — misafir de kullanabilir; giriş yapmışsa ilk sipariş kuponu için sipariş geçmişine bakılır
orders.post('/cart/quote', async (req, res) => {
  const items = parseItems(req.body)
  const body = req.body as { couponCode?: unknown; shippingId?: unknown }
  let hasOrders = false
  let personal: PersonalCoupon | null = null
  if (req.headers.authorization && typeof body.couponCode === 'string') {
    try {
      const { uid } = await verifyUser(req.headers.authorization)
      ;[hasOrders, personal] = await Promise.all([userHasOrders(uid), personalCoupon(uid, body.couponCode)])
    } catch {
      /* misafir gibi devam */
    }
  }
  const data = quote(items, typeof body.couponCode === 'string' ? body.couponCode : undefined, typeof body.shippingId === 'string' ? body.shippingId : undefined, { hasOrders, personal })
  const out: ApiResponse<Quote> = { data }
  res.json(out)
})

const ADDRESS_FIELDS: (keyof AddressInput)[] = ['title', 'firstName', 'lastName', 'phone', 'city', 'district', 'neighborhood', 'line']

function parseAddress(a: unknown): AddressInput {
  const o = (a ?? {}) as Record<string, unknown>
  const out = { isDefault: false } as AddressInput
  for (const k of ADDRESS_FIELDS) {
    const v = o[k]
    if (typeof v !== 'string' || !v.trim()) throw new HttpError('VALIDATION', 'Teslimat adresi eksik', { [k]: 'zorunlu' })
    ;(out as unknown as Record<string, string>)[k] = v.trim().slice(0, k === 'line' ? 250 : 60)
  }
  return out
}

// 19. POST /api/orders — giriş zorunlu
orders.post('/orders', async (req, res) => {
  const { uid } = await verifyUser(req.headers.authorization)
  const items = parseItems(req.body)
  const body = req.body as { couponCode?: unknown; shippingId?: unknown; expectedTotal?: unknown; address?: unknown; payment?: unknown }
  const address = parseAddress(body.address)
  const pay = (body.payment ?? {}) as { cardLast4?: unknown; installments?: unknown }
  const cardLast4 = String(pay.cardLast4 ?? '')
  if (!/^\d{4}$/.test(cardLast4)) throw new HttpError('VALIDATION', 'Kart bilgisi geçersiz')
  const installments = [1, 2, 3, 6].includes(Number(pay.installments)) ? Number(pay.installments) : 1

  const [hasOrders, personal] = await Promise.all([userHasOrders(uid), personalCoupon(uid, body.couponCode)])
  const q = quote(items, typeof body.couponCode === 'string' ? body.couponCode : undefined, typeof body.shippingId === 'string' ? body.shippingId : undefined, { hasOrders, personal })
  const missing = q.lines.filter((l) => !l.available)
  if (missing.length) throw new HttpError('OUT_OF_STOCK', `Stokta yeterli ürün yok: ${missing.map((l) => l.name).join(', ')}`)
  if (q.couponError) throw new HttpError('COUPON_INVALID', q.couponError)
  // Kullanıcının ekranda gördüğü toplam ile sunucunun hesapladığı farklıysa (kampanya bitti, fiyat değişti) onay iste
  if (typeof body.expectedTotal === 'number' && Math.abs(body.expectedTotal - q.total) > 0.009) {
    throw new HttpError('PRICE_CHANGED', 'Sepetinizdeki fiyatlar güncellendi, lütfen kontrol edip tekrar onaylayın', { total: String(q.total) })
  }

  // Stoğu düş (RAM). Aynı anda gelen iki sipariş için kontrol + düşüm senkron yapılır (Node tek iş parçacıklı).
  for (const l of q.lines) {
    const p = productById.get(l.productId)
    if (!p || p.stock < l.quantity) throw new HttpError('OUT_OF_STOCK', `${l.name} için stok yetersiz`)
  }
  for (const l of q.lines) productById.get(l.productId)!.stock -= l.quantity

  const ship = q.shippingId
  const now = new Date()
  const ref = adminDb().collection('orders').doc()
  const order: Order = {
    id: ref.id,
    uid,
    number: `CR${now.getTime().toString().slice(-8)}`,
    createdAt: now.toISOString(),
    status: 'Hazırlanıyor',
    history: [{ status: 'Hazırlanıyor', at: now.toISOString() }],
    lines: q.lines,
    subtotal: q.subtotal,
    campaignSavings: q.campaignSavings,
    couponDiscount: q.couponDiscount,
    couponCode: q.coupon?.code ?? null,
    shippingFee: q.shippingFee,
    shippingName: db.shipping.find((s) => s.id === ship)?.name ?? ship,
    total: q.total,
    address,
    payment: { method: 'kart', cardLast4, installments },
    trackingNumber: `CK${Math.floor(now.getTime() / 1000)}`
  }
  try {
    // Sipariş ve kişisel kuponun "kullanıldı" işareti birlikte yazılır (biri olmadan diğeri olmaz)
    const batch = adminDb().batch()
    batch.set(ref, order)
    // Ön koşul: kupon okunduğundan beri değişmediyse yaz → aynı kupon iki eşzamanlı siparişte kullanılamaz
    if (personal && q.coupon?.code === personal.code) {
      const at = couponTimes.get(personal)
      batch.update(adminDb().collection('coupons').doc(personal.code), { used: true, usedOrderId: ref.id }, ...(at ? [{ lastUpdateTime: at }] : []))
    }
    await batch.commit()
  } catch (e) {
    // Yazılamadıysa stoğu geri ver
    for (const l of q.lines) productById.get(l.productId)!.stock += l.quantity
    // gRPC 9 = FAILED_PRECONDITION: kupon bu arada başka bir siparişte kullanıldı
    if ((e as { code?: number }).code === 9) throw new HttpError('COUPON_INVALID', 'Bu kupon daha önce kullanıldı')
    throw e
  }
  const out: ApiResponse<Order> = { data: order }
  res.status(201).json(out)
})

// 20. POST /api/orders/:id/cancel — müşteri yalnızca "Hazırlanıyor" durumundaki kendi siparişini iptal eder
orders.post('/orders/:id/cancel', async (req, res) => {
  const { uid } = await verifyUser(req.headers.authorization)
  const ref = adminDb().collection('orders').doc(String(req.params.id))
  const result = await adminDb().runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists || snap.get('uid') !== uid) throw new HttpError('NOT_FOUND', 'Sipariş bulunamadı')
    const o = snap.data() as Order
    if (o.status !== 'Hazırlanıyor') throw new HttpError('VALIDATION', 'Kargoya verilmiş sipariş iptal edilemez')
    const at = new Date().toISOString()
    tx.update(ref, { status: 'İptal Edildi', history: [...o.history, { status: 'İptal Edildi', at }] })
    return { ...o, status: 'İptal Edildi' as const, history: [...o.history, { status: 'İptal Edildi' as const, at }] }
  })
  for (const l of result.lines) {
    const p = productById.get(l.productId)
    if (p) p.stock += l.quantity
  }
  const out: ApiResponse<Order> = { data: result }
  res.json(out)
})
