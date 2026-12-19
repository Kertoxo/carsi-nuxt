// Kimlik doğrulama: Firebase Authentication + Firestore users/{uid} profili.
import type { User } from 'firebase/auth'
import { firebaseAuth, firebaseConfigured, firestore, getFirebase } from '~/services/firebase'
import type { AuthUser, UserProfile } from '~/types/user'

/** Firebase hata kodlarını Türkçe mesaja çevirir */
export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string } | null)?.code ?? ''
  const map: Record<string, string> = {
    'auth/invalid-credential': 'E-posta veya şifre hatalı',
    'auth/wrong-password': 'E-posta veya şifre hatalı',
    'auth/user-not-found': 'E-posta veya şifre hatalı',
    'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var',
    'auth/weak-password': 'Şifre çok zayıf',
    'auth/invalid-email': 'Geçerli bir e-posta adresi girin',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı, bir süre sonra tekrar deneyin',
    'auth/network-request-failed': 'Bağlantı hatası, internetinizi kontrol edin'
  }
  return map[code] ?? 'İşlem yapılamadı, lütfen tekrar deneyin'
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const profile = ref<UserProfile | null>(null)
  /** Firebase ilk oturum kontrolünü bitirdi mi (bitene kadar "Giriş Yap" / "Hesabım" gösterilmez) */
  const ready = ref(false)
  const available = ref(false)
  let fbUser: User | null = null

  /** Firebase servisleri + auth ve firestore fonksiyonları (hepsi tembel yüklenir) */
  const fb = async () => {
    const [f, a, fs] = await Promise.all([getFirebase(), firebaseAuth(), firestore()])
    return { ...f, a, fs }
  }

  function init(onChange: (u: AuthUser | null) => void): void {
    available.value = firebaseConfigured()
    if (!available.value) {
      ready.value = true
      onChange(null) // Firebase yoksa misafir olarak devam (sepet localStorage'da)
      return
    }
    fb().then(({ auth, db, a, fs }) => {
      a.onAuthStateChanged(auth, async (u) => {
        fbUser = u
        user.value = u ? { uid: u.uid, email: u.email ?? '', displayName: u.displayName ?? '' } : null
        profile.value = null
        if (u) {
          const snap = await fs.getDoc(fs.doc(db, 'users', u.uid)).catch(() => null)
          if (snap?.exists()) profile.value = snap.data() as UserProfile
        }
        ready.value = true
        onChange(user.value)
      })
    }).catch((e: unknown) => {
      console.error('[auth] Firebase başlatılamadı:', e)
      available.value = false
      ready.value = true
      onChange(null)
    })
  }

  async function login(email: string, password: string): Promise<void> {
    const { auth, a } = await fb()
    await a.signInWithEmailAndPassword(auth, email.trim(), password)
  }

  async function register(data: { firstName: string; lastName: string; email: string; password: string; phone: string }): Promise<void> {
    const { auth, db, a, fs } = await fb()
    const cred = await a.createUserWithEmailAndPassword(auth, data.email.trim(), data.password)
    const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`
    await a.updateProfile(cred.user, { displayName })
    const p: UserProfile = {
      uid: cred.user.uid, email: data.email.trim(), firstName: data.firstName.trim(), lastName: data.lastName.trim(),
      phone: data.phone.trim(), gender: 'belirtilmemis', createdAt: new Date().toISOString()
    }
    await fs.setDoc(fs.doc(db, 'users', cred.user.uid), p)
    profile.value = p
    user.value = { uid: cred.user.uid, email: p.email, displayName }
  }

  async function saveProfile(p: Pick<UserProfile, 'firstName' | 'lastName' | 'phone' | 'gender'>): Promise<void> {
    const { db, a, fs } = await fb()
    if (!fbUser || !user.value) throw new Error('Giriş yapılmamış')
    const next: UserProfile = { ...(profile.value ?? { uid: user.value.uid, email: user.value.email, createdAt: new Date().toISOString() }), ...p } as UserProfile
    await fs.setDoc(fs.doc(db, 'users', user.value.uid), next)
    const displayName = `${p.firstName} ${p.lastName}`.trim()
    await a.updateProfile(fbUser, { displayName })
    profile.value = next
    user.value = { ...user.value, displayName }
  }

  const resetPassword = async (email: string): Promise<void> => { const { auth, a } = await fb(); await a.sendPasswordResetEmail(auth, email.trim()) }
  const logout = async (): Promise<void> => { const { auth, a } = await fb(); await a.signOut(auth) }
  const idToken = async (): Promise<string | undefined> => fbUser?.getIdToken()

  return { user, profile, ready, available, init, login, register, saveProfile, resetPassword, logout, idToken }
})
