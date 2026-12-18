// Bir ürünün Firestore'daki müşteri yorumları (herkese açık okuma)
import { firebaseConfigured, firestore, getFirebase } from '~/services/firebase'
import type { Review } from '~/types/user'

export function useProductReviews(productId: Ref<number> | ComputedRef<number>) {
  const reviews = ref<Review[]>([])
  const loading = ref(false)
  async function load(): Promise<void> {
    if (!firebaseConfigured()) return
    loading.value = true
    try {
      const [{ db }, fs] = await Promise.all([getFirebase(), firestore()])
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'reviews'), fs.where('productId', '==', productId.value), fs.orderBy('createdAt', 'desc'), fs.limit(30)))
      reviews.value = snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
    } catch { reviews.value = [] } finally { loading.value = false }
  }
  onMounted(load)
  watch(productId, load)
  return { reviews, loading, reload: load }
}
