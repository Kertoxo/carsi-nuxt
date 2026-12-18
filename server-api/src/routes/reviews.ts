// Ürün değerlendirmesi: yalnızca ürünü satın almış (iptal edilmemiş siparişinde bulunan) kullanıcı yazabilir.
// Kural sunucuda uygulanır; Firestore kurallarında istemcinin reviews koleksiyonuna yazması kapalıdır (silme hariç).
import { Router } from 'express'
import type { ApiResponse } from '../../../types/api'
import type { Order, Review } from '../../../types/user'
import { productById } from '../data'
import { adminDb, verifyUser } from '../firebase'
import { HttpError } from '../lib/errors'

export const reviews = Router()

async function hasPurchased(uid: string, productId: number): Promise<boolean> {
  const snap = await adminDb().collection('orders').where('uid', '==', uid).get()
  return snap.docs.some((d) => {
    const o = d.data() as Order
    return o.status !== 'İptal Edildi' && o.lines.some((l) => l.productId === productId)
  })
}

// 21. GET /api/reviews/eligibility?productId= — giriş yapmış kullanıcı bu ürünü değerlendirebilir mi
reviews.get('/reviews/eligibility', async (req, res) => {
  const { uid } = await verifyUser(req.headers.authorization)
  const productId = Number(req.query.productId)
  if (!productById.has(productId)) throw new HttpError('NOT_FOUND', 'Ürün bulunamadı')
  const out: ApiResponse<{ canReview: boolean }> = { data: { canReview: await hasPurchased(uid, productId) } }
  res.json(out)
})

// 22. POST /api/reviews — değerlendirme yaz / güncelle (kişi başına ürün başına bir tane)
reviews.post('/reviews', async (req, res) => {
  const { uid } = await verifyUser(req.headers.authorization)
  const body = (req.body ?? {}) as { productId?: unknown; rating?: unknown; text?: unknown; authorName?: unknown }
  const productId = Number(body.productId)
  const rating = Number(body.rating)
  const text = typeof body.text === 'string' ? body.text.trim() : ''
  const product = productById.get(productId)
  if (!product) throw new HttpError('NOT_FOUND', 'Ürün bulunamadı')
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError('VALIDATION', 'Puan 1–5 arasında olmalı')
  if (text.length < 10 || text.length > 1000) throw new HttpError('VALIDATION', 'Yorum 10–1000 karakter olmalı')
  if (!(await hasPurchased(uid, productId))) throw new HttpError('UNAUTHORIZED', 'Yalnızca bu ürünü satın alan müşteriler değerlendirme yapabilir')
  const authorName = typeof body.authorName === 'string' && body.authorName.trim() ? body.authorName.trim().slice(0, 40) : 'Müşteri'
  const id = `${uid}_${productId}`
  const review: Review = { id, uid, productId, productName: product.name, authorName, rating, text, createdAt: new Date().toISOString() }
  await adminDb().collection('reviews').doc(id).set(review)
  const out: ApiResponse<Review> = { data: review }
  res.status(201).json(out)
})
