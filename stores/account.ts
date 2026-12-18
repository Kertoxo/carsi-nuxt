// Hesap verileri: adresler (users/{uid}/addresses), siparişler (orders, yalnızca okunur), yorumlar (reviews).
import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, setDoc, updateDoc, where, writeBatch
} from 'firebase/firestore'
import type { Address, AddressInput, Order, Review, ReviewInput } from '~/types/user'

export const useAccountStore = defineStore('account', () => {
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const reviews = ref<Review[]>([])
  const loading = ref(false)

  const fb = () => {
    const f = useNuxtApp().$firebase
    const u = useAuthStore().user
    if (!f || !u) throw new Error('Giriş yapılmamış')
    return { db: f.db, uid: u.uid, name: u.displayName || u.email }
  }

  async function loadAddresses(): Promise<void> {
    const { db, uid } = fb()
    const snap = await getDocs(collection(db, 'users', uid, 'addresses'))
    addresses.value = snap.docs.map((d) => ({ ...(d.data() as AddressInput), id: d.id })).sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
  }

  async function saveAddress(input: AddressInput, id?: string): Promise<void> {
    const { db, uid } = fb()
    const col = collection(db, 'users', uid, 'addresses')
    const makeDefault = input.isDefault || addresses.value.length === 0
    if (makeDefault) {
      // Tek varsayılan adres: diğerlerinin işaretini kaldır
      const batch = writeBatch(db)
      addresses.value.filter((a) => a.isDefault && a.id !== id).forEach((a) => batch.update(doc(col, a.id), { isDefault: false }))
      await batch.commit()
    }
    const data = { ...input, isDefault: makeDefault }
    if (id) await setDoc(doc(col, id), data)
    else await addDoc(col, data)
    await loadAddresses()
  }

  async function removeAddress(id: string): Promise<void> {
    const { db, uid } = fb()
    await deleteDoc(doc(db, 'users', uid, 'addresses', id))
    await loadAddresses()
  }

  async function loadOrders(): Promise<void> {
    const { db, uid } = fb()
    loading.value = true
    try {
      const snap = await getDocs(query(collection(db, 'orders'), where('uid', '==', uid), orderBy('createdAt', 'desc')))
      orders.value = snap.docs.map((d) => d.data() as Order)
    } finally {
      loading.value = false
    }
  }

  const replaceOrder = (o: Order): void => {
    orders.value = orders.value.some((x) => x.id === o.id) ? orders.value.map((x) => (x.id === o.id ? o : x)) : [o, ...orders.value]
  }

  async function loadReviews(): Promise<void> {
    const { db, uid } = fb()
    const snap = await getDocs(query(collection(db, 'reviews'), where('uid', '==', uid), orderBy('createdAt', 'desc')))
    reviews.value = snap.docs.map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
  }

  async function addReview(input: ReviewInput): Promise<void> {
    const { db, uid, name } = fb()
    const parts = name.split(' ')
    // Ad soyadın yalnızca baş harfi gösterilir: "Ayşe Y."
    const authorName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]![0]}.` : name.split('@')[0] ?? 'Müşteri'
    // Belge kimliği uid_ürün: kişi başına ürün başına tek yorum (kurallarda da kontrol edilir)
    await setDoc(doc(db, 'reviews', `${uid}_${input.productId}`), { ...input, uid, authorName, createdAt: new Date().toISOString() })
    await loadReviews()
  }

  async function removeReview(id: string): Promise<void> {
    const { db } = fb()
    await deleteDoc(doc(db, 'reviews', id))
    reviews.value = reviews.value.filter((r) => r.id !== id)
  }

  async function updateReview(id: string, patch: Pick<Review, 'rating' | 'text'>): Promise<void> {
    const { db } = fb()
    await updateDoc(doc(db, 'reviews', id), patch)
    await loadReviews()
  }

  function reset(): void {
    addresses.value = []
    orders.value = []
    reviews.value = []
  }

  return { addresses, orders, reviews, loading, loadAddresses, saveAddress, removeAddress, loadOrders, replaceOrder, loadReviews, addReview, removeReview, updateReview, reset }
})
