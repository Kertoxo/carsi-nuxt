// Firebase istemci eklentisi (yalnızca tarayıcıda çalışır: *.client.ts)
// Yapılandırma .env -> runtimeConfig.public.firebase üzerinden gelir; anahtar koda gömülmez.
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

export default defineNuxtPlugin({
  name: 'firebase',
  setup() {
  const config = useRuntimeConfig().public
  const fb = config.firebase
  let services: FirebaseServices | null = null

  if (fb.apiKey && fb.projectId) {
    const app = getApps()[0] ?? initializeApp({ ...fb })
    const auth = getAuth(app)
    const db = getFirestore(app)
    if (config.firebaseEmulator) {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      connectFirestoreEmulator(db, '127.0.0.1', 8080)
    }
    services = { app, auth, db }
  } else {
    console.warn('[firebase] .env içinde NUXT_PUBLIC_FIREBASE_* tanımlı değil — giriş, sepet senkronu ve siparişler devre dışı.')
  }

  return { provide: { firebase: services } }
  }
})
