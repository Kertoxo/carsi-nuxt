// Kimlik doğrulama: Firebase Authentication + Firestore users/{uid} profili.
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile, type User
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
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

  const fb = () => {
    const f = useNuxtApp().$firebase
    if (!f) throw new Error('Firebase yapılandırılmamış (.env dosyasını doldurun)')
    return f
  }

  function init(onChange: (u: AuthUser | null) => void): void {
    const f = useNuxtApp().$firebase
    available.value = !!f
    if (!f) {
      ready.value = true
      onChange(null) // Firebase yoksa misafir olarak devam (sepet localStorage'da)
      return
    }
    onAuthStateChanged(f.auth, async (u) => {
      fbUser = u
      user.value = u ? { uid: u.uid, email: u.email ?? '', displayName: u.displayName ?? '' } : null
      profile.value = null
      if (u) {
        const snap = await getDoc(doc(f.db, 'users', u.uid)).catch(() => null)
        if (snap?.exists()) profile.value = snap.data() as UserProfile
      }
      ready.value = true
      onChange(user.value)
    })
  }

  async function login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(fb().auth, email.trim(), password)
  }

  async function register(data: { firstName: string; lastName: string; email: string; password: string; phone: string }): Promise<void> {
    const f = fb()
    const cred = await createUserWithEmailAndPassword(f.auth, data.email.trim(), data.password)
    const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`
    await updateProfile(cred.user, { displayName })
    const p: UserProfile = {
      uid: cred.user.uid, email: data.email.trim(), firstName: data.firstName.trim(), lastName: data.lastName.trim(),
      phone: data.phone.trim(), gender: 'belirtilmemis', createdAt: new Date().toISOString()
    }
    await setDoc(doc(f.db, 'users', cred.user.uid), p)
    profile.value = p
    user.value = { uid: cred.user.uid, email: p.email, displayName }
  }

  async function saveProfile(p: Pick<UserProfile, 'firstName' | 'lastName' | 'phone' | 'gender'>): Promise<void> {
    const f = fb()
    if (!fbUser || !user.value) throw new Error('Giriş yapılmamış')
    const next: UserProfile = { ...(profile.value ?? { uid: user.value.uid, email: user.value.email, createdAt: new Date().toISOString() }), ...p } as UserProfile
    await setDoc(doc(f.db, 'users', user.value.uid), next)
    const displayName = `${p.firstName} ${p.lastName}`.trim()
    await updateProfile(fbUser, { displayName })
    profile.value = next
    user.value = { ...user.value, displayName }
  }

  const resetPassword = async (email: string): Promise<void> => sendPasswordResetEmail(fb().auth, email.trim())
  const logout = async (): Promise<void> => signOut(fb().auth)
  const idToken = async (): Promise<string | undefined> => fbUser?.getIdToken()

  return { user, profile, ready, available, init, login, register, saveProfile, resetPassword, logout, idToken }
})
