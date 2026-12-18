// Hesap verileri: adresler (users/{uid}/addresses), siparişler (orders, yalnızca okunur), yorumlar (reviews).
import { firestore, getFirebase } from '~/services/firebase'
import type { Address, AddressInput, Order, PersonalCoupon, Review, ReviewInput } from '~/types/user'

export const useAccountStore = defineStore('account', () => {
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const reviews = ref<Review[]>([])
  const coupons = ref<PersonalCoupon[]>([])
  const loading = ref(false)

  /** Oturumdaki kullanıcı + Firestore (SDK tembel yüklenir) */
  const fb = async () => {
    const u = useAuthStore().user
    if (!u) throw new Error('Giriş yapılmamış')
    const [{ db }, fs] = await Promise.all([getFirebase(), firestore()])
    return { db, fs, uid: u.uid }
  }
  const displayName = (): string => { const u = useAuthStore().user; return u?.displayName || u?.email || 'Müşteri' }

  async function loadAddresses(): Promise<void> {
    const { db, fs, uid } = await fb()
    const snap = await fs.getDocs(fs.collection(db, 'users', uid, 'addresses'))
    addresses.value = snap.docs.map((d) => ({ ...(d.data() as AddressInput), id: d.id })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  }

  async function saveAddress(input: AddressInput, id?: string): Promise<void> {
    const { db, fs, uid } = await fb()
    const col = fs.collection(db, 'users', uid, 'addresses')
    const makeDefault = input.isDefault || addresses.value.length === 0
    if (makeDefault) {
      // Tek varsayılan adres: diğerlerinin işaretini kaldır
      const batch = fs.writeBatch(db)
      addresses.value.filter((a) => a.isDefault && a.id !== id).forEach((a) => batch.update(fs.doc(col, a.id), { isDefault: false }))
      await batch.commit()
    }
    const data = { ...input, isDefault: makeDefault }
    if (id) await fs.setDoc(fs.doc(col, id), data)
    else await fs.addDoc(col, data)
    await loadAddresses()
  }

  async function removeAddress(id: string): Promise<void> {
    const { db, fs, uid } = await fb()
    await fs.deleteDoc(fs.doc(db, 'users', uid, 'addresses', id))
    await loadAddresses()
  }

  async function loadOrders(): Promise<void> {
    const { db, fs, uid } = await fb()
    loading.value = true
    try {
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'orders'), fs.where('uid', '==', uid), fs.orderBy('createdAt', 'desc')))
      orders.value = snap.docs.map((d) => d.data() as Order)
    } finally {
      loading.value = false
    }
  }

  /** Tek sipariş: önce bellekte, yoksa Firestore'dan (kurallar yalnızca sahibine okuma izni verir) */
  async function getOrder(id: string): Promise<Order | null> {
    const cached = orders.value.find((o) => o.id === id)
    if (cached) return cached
    const { db, fs, uid } = await fb()
    const snap = await fs.getDoc(fs.doc(db, 'orders', id))
    if (!snap.exists()) return null
    const o = snap.data() as Order
    return o.uid === uid ? o : null
  }

  const replaceOrder = (o: Order): void => {
    orders.value = orders.value.some((x) => x.id === o.id) ? orders.value.map((x) => (x.id === o.id ? o : x)) : [o, ...orders.value]
  }

  /** Çarktan kazanılan kişisel kuponlar (Firestore coupons, uid filtresi — kurallar yalnızca sahibine okutur) */
  async function loadCoupons(): Promise<void> {
    const { db, fs, uid } = await fb()
    const snap = await fs.getDocs(fs.query(fs.collection(db, 'coupons'), fs.where('uid', '==', uid), fs.orderBy('createdAt', 'desc')))
    coupons.value = snap.docs.map((d) => d.data() as PersonalCoupon)
  }

  async function loadReviews(): Promise<void> {
    const { db, fs, uid } = await fb()
    const snap = await fs.getDocs(fs.query(fs.collection(db, 'reviews'), fs.where('uid', '==', uid), fs.orderBy('createdAt', 'desc')))
    reviews.value = snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
  }

  /** Değerlendirme Express üzerinden yazılır: sunucu satın alma kontrolü yapar */
  async function addReview(input: ReviewInput): Promise<Review> {
    const name = displayName()
    const parts = name.split(' ')
    // Ad soyadın yalnızca baş harfi gösterilir: "Ayşe Y."
    const authorName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]!.charAt(0)}.` : (name.split('@')[0] ?? 'Müşteri')
    const token = await useAuthStore().idToken()
    const r = await useApi().request<Review>('/reviews', { method: 'POST', body: { ...input, authorName }, token })
    reviews.value = [r, ...reviews.value.filter((x) => x.id !== r.id)]
    return r
  }

  async function canReview(productId: number): Promise<boolean> {
    const token = await useAuthStore().idToken()
    if (!token) return false
    const r = await useApi().request<{ canReview: boolean }>('/reviews/eligibility', { query: { productId }, token }).catch(() => ({ canReview: false }))
    return r.canReview
  }

  async function removeReview(id: string): Promise<void> {
    const { db, fs } = await fb()
    await fs.deleteDoc(fs.doc(db, 'reviews', id))
    reviews.value = reviews.value.filter((r) => r.id !== id)
  }

  function reset(): void {
    addresses.value = []
    orders.value = []
    reviews.value = []
    coupons.value = []
  }

  return { addresses, orders, reviews, coupons, loading, loadCoupons, loadAddresses, saveAddress, removeAddress, loadOrders, getOrder, replaceOrder, loadReviews, addReview, canReview, removeReview, reset }
})
