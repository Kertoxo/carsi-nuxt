// Sepet: satırlar istemcide (misafir: localStorage, üye: Firestore carts/{uid}); FİYAT ise her zaman
// Express /api/cart/quote ucundan gelir. İstemci fiyat hesaplamaz, yalnızca gösterir.
import { firebaseConfigured, firestore, getFirebase } from '~/services/firebase'
import type { Quote } from '~/types/api'
import type { CartDoc, CartItem } from '~/types/user'

const LOCAL_KEY = 'carsi:sepet'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const couponCode = ref<string | null>(null)
  const shippingId = ref('standart')
  const quote = ref<Quote | null>(null)
  const quoteLoading = ref(false)
  const loaded = ref(false)
  let uid: string | null = null
  let seq = 0

  const count = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))

  function readLocal(): CartItem[] {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]')
      return Array.isArray(v) ? (v as CartItem[]).filter((x) => Number.isInteger(x.productId) && Number.isInteger(x.quantity)) : []
    } catch { return [] }
  }

  async function persist(): Promise<void> {
    if (!import.meta.client) return
    if (uid) {
      const userId = uid
      const d: CartDoc = { items: items.value, couponCode: couponCode.value, updatedAt: new Date().toISOString() }
      await Promise.all([getFirebase(), firestore()]).then(([{ db }, fs]) => fs.setDoc(fs.doc(db, 'carts', userId), d)).catch(() => undefined)
    } else {
      try { localStorage.setItem(LOCAL_KEY, JSON.stringify(items.value)) } catch { /* yok say */ }
    }
  }

  /** Oturum değişince çağrılır. Girişte misafir sepeti üye sepetiyle birleştirilir. */
  async function attach(userId: string | null): Promise<void> {
    if (!import.meta.client) return
    if (userId && firebaseConfigured()) {
      const snap = await Promise.all([getFirebase(), firestore()]).then(([{ db }, fs]) => fs.getDoc(fs.doc(db, 'carts', userId))).catch(() => null)
      const remote = snap?.exists() ? (snap.data() as CartDoc) : null
      const merged = new Map<string, CartItem>()
      for (const it of [...(remote?.items ?? []), ...readLocal()]) {
        const prev = merged.get(it.key)
        merged.set(it.key, prev ? { ...prev, quantity: Math.min(10, prev.quantity + it.quantity) } : it)
      }
      uid = userId
      items.value = [...merged.values()]
      couponCode.value = remote?.couponCode ?? couponCode.value
      localStorage.removeItem(LOCAL_KEY)
      await persist()
    } else {
      uid = null
      items.value = readLocal()
      couponCode.value = null
    }
    loaded.value = true
    await refreshQuote()
  }

  /** Sunucudan fiyat teklifi al (en son istek kazanır) */
  async function refreshQuote(token?: string): Promise<void> {
    if (!items.value.length) {
      quote.value = null
      return
    }
    const my = ++seq
    quoteLoading.value = true
    try {
      const { request } = useApi()
      const q = await request<Quote>('/cart/quote', {
        method: 'POST',
        body: { items: items.value.map(({ productId, quantity, variant }) => ({ productId, quantity, variant })), couponCode: couponCode.value ?? undefined, shippingId: shippingId.value },
        token
      })
      if (my === seq) quote.value = q
    } finally {
      if (my === seq) quoteLoading.value = false
    }
  }

  async function add(productId: number, variant: Record<string, string>, quantity = 1): Promise<void> {
    const key = cartKey(productId, variant)
    const existing = items.value.find((i) => i.key === key)
    if (existing) existing.quantity = Math.min(10, existing.quantity + quantity)
    else items.value = [...items.value, { key, productId, variant, quantity, addedAt: new Date().toISOString() }]
    await persist()
  }
  async function setQuantity(index: number, quantity: number): Promise<void> {
    const it = items.value[index]
    if (!it) return
    it.quantity = Math.min(10, Math.max(1, quantity))
    await persist()
  }
  async function remove(index: number): Promise<void> {
    items.value = items.value.filter((_, i) => i !== index)
    await persist()
  }
  async function setCoupon(code: string | null): Promise<void> {
    couponCode.value = code
    await persist()
  }
  async function clear(): Promise<void> {
    items.value = []
    couponCode.value = null
    quote.value = null
    await persist()
  }

  return { items, couponCode, shippingId, quote, quoteLoading, loaded, count, attach, refreshQuote, add, setQuantity, remove, setCoupon, clear }
})
