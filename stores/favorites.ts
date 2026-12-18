// Favoriler: Firestore favorites/{uid}. Trendyol'daki gibi favori eklemek için giriş gerekir.
import { firebaseConfigured, firestore, getFirebase } from '~/services/firebase'
import type { FavoritesDoc } from '~/types/user'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<number[]>([])
  let uid: string | null = null

  async function attach(userId: string | null): Promise<void> {
    uid = userId
    ids.value = []
    if (!userId || !firebaseConfigured()) return
    const snap = await Promise.all([getFirebase(), firestore()]).then(([{ db }, fs]) => fs.getDoc(fs.doc(db, 'favorites', userId))).catch(() => null)
    ids.value = snap?.exists() ? (snap.data() as FavoritesDoc).productIds : []
  }

  const has = (id: number): boolean => ids.value.includes(id)

  /** Eklendiyse true, çıkarıldıysa false döner. Giriş yoksa hata fırlatır (sayfa giriş modalını açar). */
  async function toggle(id: number): Promise<boolean> {
    const userId = uid
    if (!userId || !firebaseConfigured()) throw new Error('LOGIN_REQUIRED')
    const added = !has(id)
    const next = added ? [id, ...ids.value] : ids.value.filter((x) => x !== id)
    const prev = ids.value
    ids.value = next
    try {
      const d: FavoritesDoc = { productIds: next, updatedAt: new Date().toISOString() }
      const [{ db }, fs] = await Promise.all([getFirebase(), firestore()])
      await fs.setDoc(fs.doc(db, 'favorites', userId), d)
    } catch (e) {
      ids.value = prev
      throw e
    }
    return added
  }

  return { ids, has, attach, toggle }
})
