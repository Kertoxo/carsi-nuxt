// Örnek Firebase verisi: 1 test kullanıcısı + profil + adres + 2 örnek sipariş (biri "Teslim Edildi").
// Gereksinim: "En az 1 test kullanıcısı ve örnek sipariş". Kullanım:  npm run seed
// .env'deki FIREBASE_* (servis hesabı) ile çalışır; tekrar çalıştırılırsa aynı belgelerin üzerine yazar,
// kullanıcıyı yeniden oluşturmaz. Hesap: SEED_EMAIL / SEED_PASSWORD (yoksa aşağıdaki demo değerleri).
import 'dotenv/config'
import { getAuth } from 'firebase-admin/auth'
import type { AddressInput, Order, OrderStatus, UserProfile } from '../types/user'
import { db } from '../server-api/src/data'
import { adminDb, firebaseConfigured } from '../server-api/src/firebase'
import { quote } from '../server-api/src/lib/quote'

const EMAIL = process.env.SEED_EMAIL ?? 'demo@carsi.test'
const PASSWORD = process.env.SEED_PASSWORD ?? 'CarsiDemo2026'

async function main(): Promise<void> {
  if (!firebaseConfigured()) throw new Error('.env içinde FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY yok')
  adminDb() // firebase-admin uygulamasını başlatır
  const auth = getAuth()
  const user = await auth.getUserByEmail(EMAIL).catch(() => auth.createUser({ email: EMAIL, password: PASSWORD, displayName: 'Demo Kullanıcı' }))
  const uid = user.uid
  const now = new Date()

  const profile: UserProfile = { uid, email: EMAIL, firstName: 'Demo', lastName: 'Kullanıcı', phone: '05320000000', gender: 'belirtilmemis', createdAt: now.toISOString() }
  await adminDb().collection('users').doc(uid).set(profile, { merge: true })

  const address: AddressInput = {
    title: 'Ev', firstName: 'Demo', lastName: 'Kullanıcı', phone: '05320000000',
    city: 'Yalova', district: 'Merkez', neighborhood: 'Bahçelievler', line: 'Örnek Sokak No:1 Daire:2', isDefault: true
  }
  await adminDb().collection('users').doc(uid).collection('addresses').doc('ornek-ev').set(address)

  // Fiyatlar gerçek siparişteki gibi sunucunun teklif motoruyla hesaplanır
  const samples: { productIds: number[]; status: OrderStatus; daysAgo: number }[] = [
    { productIds: [1, 34], status: 'Teslim Edildi', daysAgo: 6 },
    { productIds: [143], status: 'Kargoya Verildi', daysAgo: 1 }
  ]
  const flow: OrderStatus[] = ['Hazırlanıyor', 'Kargoya Verildi', 'Teslim Edildi']
  for (const [i, s] of samples.entries()) {
    const at = new Date(now.getTime() - s.daysAgo * 86_400_000)
    const q = quote(s.productIds.map((productId) => ({ productId, quantity: 1, variant: {} })), undefined, 'standart', { hasOrders: true }, at)
    const id = `ornek-siparis-${i + 1}`
    const order: Order = {
      id,
      uid,
      number: `CR${(at.getTime() + i).toString().slice(-8)}`,
      createdAt: at.toISOString(),
      status: s.status,
      history: flow.slice(0, flow.indexOf(s.status) + 1).map((st, k) => ({ status: st, at: new Date(at.getTime() + k * 86_400_000).toISOString() })),
      lines: q.lines,
      subtotal: q.subtotal,
      campaignSavings: q.campaignSavings,
      couponDiscount: q.couponDiscount,
      couponCode: null,
      shippingFee: q.shippingFee,
      shippingName: db.shipping.find((x) => x.id === q.shippingId)?.name ?? q.shippingId,
      total: q.total,
      address,
      payment: { method: 'kart', cardLast4: '4242', installments: 1 },
      trackingNumber: `CK${Math.floor(at.getTime() / 1000)}`
    }
    await adminDb().collection('orders').doc(id).set(order)
  }
  console.log(`Hazır: ${EMAIL} — profil, 1 adres, ${samples.length} örnek sipariş`)
}

main().then(
  () => process.exit(0),
  (e: unknown) => {
    console.error('Seed başarısız:', e instanceof Error ? e.message : e)
    process.exit(1)
  }
)
