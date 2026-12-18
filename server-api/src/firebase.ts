// firebase-admin: yalnızca sunucuda. Siparişleri Firestore'a yazar, istemcinin kimliğini (ID token) doğrular.
// Anahtarlar .env'den okunur; emülatör değişkenleri (FIRESTORE_EMULATOR_HOST…) varsa gerçek anahtar gerekmez.
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import { HttpError } from './lib/errors'

let app: App | null = null

export function firebaseConfigured(): boolean {
  return Boolean(process.env.FIRESTORE_EMULATOR_HOST || (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY))
}

function getApp(): App {
  if (app) return app
  if (!firebaseConfigured()) {
    throw new HttpError('CONFIG', 'Sipariş servisi yapılandırılmamış: .env içindeki FIREBASE_* değişkenlerini doldurun')
  }
  const existing = getApps()[0]
  if (existing) return (app = existing)
  const projectId = process.env.FIREBASE_PROJECT_ID ?? 'demo-carsi'
  app = process.env.FIRESTORE_EMULATOR_HOST
    ? initializeApp({ projectId })
    : initializeApp({
        credential: cert({
          projectId,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          // .env'de tek satır olarak "\n" ile saklanır
          privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n')
        })
      })
  return app
}

export const adminDb = (): Firestore => getFirestore(getApp())

/** Authorization: Bearer <Firebase ID token> -> uid. Geçersizse 401. */
export async function verifyUser(authHeader: string | undefined): Promise<{ uid: string; email: string }> {
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!token) throw new HttpError('UNAUTHORIZED', 'Giriş yapmalısınız')
  try {
    const decoded = await getAuth(getApp()).verifyIdToken(token)
    return { uid: decoded.uid, email: decoded.email ?? '' }
  } catch {
    throw new HttpError('UNAUTHORIZED', 'Oturum geçersiz veya süresi dolmuş')
  }
}
