// Firebase istemcisi — TEMBEL yükleme. Firebase SDK'sı (~600 KB) ilk sayfa paketine girmesin diye yalnızca
// gerektiğinde dinamik import() ile indirilir. Yapılandırma eklentiden (runtimeConfig) bir kez verilir.
import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

export interface FirebaseWebConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

let config: FirebaseWebConfig | null = null
let useEmulator = false
let loading: Promise<FirebaseServices> | null = null

export function configureFirebase(c: FirebaseWebConfig, emulator: boolean): void {
  config = c.apiKey && c.projectId ? c : null
  useEmulator = emulator
}

export const firebaseConfigured = (): boolean => config !== null

/** Firestore fonksiyonları (doc, getDoc…) — ayrı parça olarak yüklenir */
export const firestore = (): Promise<typeof import('firebase/firestore')> => import('firebase/firestore')
export const firebaseAuth = (): Promise<typeof import('firebase/auth')> => import('firebase/auth')

export function getFirebase(): Promise<FirebaseServices> {
  const c = config
  if (!c) return Promise.reject(new Error('Firebase yapılandırılmamış (.env dosyasını doldurun)'))
  loading ??= (async () => {
    const [{ initializeApp, getApps }, a, f] = await Promise.all([import('firebase/app'), firebaseAuth(), firestore()])
    const app = getApps()[0] ?? initializeApp({ ...c })
    const auth = a.getAuth(app)
    const db = f.getFirestore(app)
    if (useEmulator) {
      a.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      f.connectFirestoreEmulator(db, '127.0.0.1', 8080)
    }
    return { app, auth, db }
  })()
  return loading
}
