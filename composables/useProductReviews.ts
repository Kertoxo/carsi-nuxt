// Bir ürünün Firestore'daki müşteri yorumları (herkese açık okuma)
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore'
import type { Review } from '~/types/user'

export function useProductReviews(productId: Ref<number> | ComputedRef<number>) {
  const reviews = ref<Review[]>([])
  const loading = ref(false)
  async function load(): Promise<void> {
    const f = useNuxtApp().$firebase
    if (!f) return
    loading.value = true
    try {
      const snap = await getDocs(query(collection(f.db, 'reviews'), where('productId', '==', productId.value), orderBy('createdAt', 'desc'), limit(30)))
      reviews.value = snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
    } catch { reviews.value = [] } finally { loading.value = false }
  }
  onMounted(load)
  watch(productId, load)
  return { reviews, loading, reload: load }
}
