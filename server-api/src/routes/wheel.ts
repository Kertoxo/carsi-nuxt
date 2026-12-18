// Şans çarkı: sonucu SUNUCU belirler (istemci yalnızca animasyonu oynatır). Günde bir çevirme,
// Firestore transaction ile garanti edilir; kazanılan kupon coupons/{kod} belgesine sahibinin uid'siyle yazılır.
import { Router } from 'express'
import type { ApiResponse } from '../../../types/api'
import type { PersonalCoupon, SpinResult, WheelState } from '../../../types/user'
import { db } from '../data'
import { adminDb, firebaseConfigured, verifyUser } from '../firebase'
import { HttpError } from '../lib/errors'
import { couponCode, dayKey, nextMidnight, pickSlice } from '../lib/wheel'

export const wheel = Router()

// 24. GET /api/wheel — dilimler + (giriş yapılmışsa) bugün çevirebilir mi
wheel.get('/wheel', async (req, res) => {
  let canSpin: boolean | null = null
  let nextSpinAt: string | null = null
  if (req.headers.authorization && firebaseConfigured()) {
    try {
      const { uid } = await verifyUser(req.headers.authorization)
      const snap = await adminDb().collection('wheelSpins').doc(uid).get()
      const now = new Date()
      canSpin = snap.get('lastDay') !== dayKey(now)
      nextSpinAt = canSpin ? null : nextMidnight(now).toISOString()
    } catch { /* misafir gibi */ }
  }
  const out: ApiResponse<WheelState> = { data: { slices: db.wheel.slices, daysValid: db.wheel.daysValid, canSpin, nextSpinAt } }
  res.json(out)
})

// 25. POST /api/wheel/spin — giriş zorunlu, günde bir
wheel.post('/wheel/spin', async (req, res) => {
  const { uid } = await verifyUser(req.headers.authorization)
  const now = new Date()
  const index = pickSlice(db.wheel.slices)
  const slice = db.wheel.slices[index]!
  const spinRef = adminDb().collection('wheelSpins').doc(uid)
  const coupon: PersonalCoupon | null = slice.reward
    ? {
        ...slice.reward,
        code: couponCode(),
        uid,
        createdAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + db.wheel.daysValid * 86_400_000).toISOString(),
        used: false,
        usedOrderId: null
      }
    : null
  await adminDb().runTransaction(async (tx) => {
    const snap = await tx.get(spinRef)
    if (snap.get('lastDay') === dayKey(now)) throw new HttpError('RATE_LIMIT', 'Bugünkü çevirme hakkını kullandın, yarın tekrar gel!')
    tx.set(spinRef, { lastDay: dayKey(now), lastSliceId: slice.id, at: now.toISOString() })
    if (coupon) tx.set(adminDb().collection('coupons').doc(coupon.code), coupon)
  })
  const out: ApiResponse<SpinResult> = { data: { index, slice, coupon, nextSpinAt: nextMidnight(now).toISOString() } }
  res.status(201).json(out)
})
