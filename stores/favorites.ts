// Favoriler: Firestore favorites/{uid}. Trendyol'daki gibi favori eklemek için giriş gerekir.
import { doc, getDoc, setDoc } from 'firebase/firestore'
import type { FavoritesDoc } from '~/types/user'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<number[]>([])
  let uid: string | null = null

  async function attach(userId: string | null): Promise<void> {
    uid = userId
    ids.value = []
    const f = useNuxtApp().$firebase
    if (!userId || !f) return
    const snap = await getDoc(doc(f.db, 'favorites', userId)).catch(() => null)
    ids.value = snap?.exists() ? (snap.data() as FavoritesDoc).productIds : []
  }

  const has = (id: number): boolean => ids.value.includes(id)

  /** Eklendiyse true, çıkarıldıysa false döner. Giriş yoksa hata fırlatır (sayfa giriş modalını açar). */
  async function toggle(id: number): Promise<boolean> {
    const f = useNuxtApp().$firebase
    if (!uid || !f) throw new Error('LOGIN_REQUIRED')
    const added = !has(id)
    const next = added ? [id, ...ids.value] : ids.value.filter((x) => x !== id)
    const prev = ids.value
    ids.value = next
    try {
      const d: FavoritesDoc = { productIds: next, updatedAt: new Date().toISOString() }
      await setDoc(doc(f.db, 'favorites', uid), d)
    } catch (e) {
      ids.value = prev
      throw e
    }
    return added
  }

  return { ids, has, attach, toggle }
})
