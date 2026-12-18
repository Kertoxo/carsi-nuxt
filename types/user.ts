// Kullanıcıya özel veriler — Firebase (Authentication + Firestore).
import type { CartLineInput, QuoteLine } from './api'
import type { Coupon, WheelSlice } from './catalog'

/** Firestore: users/{uid} */
export interface UserProfile {
  uid: string
  email: string
  firstName: string
  lastName: string
  phone: string
  gender: 'kadin' | 'erkek' | 'belirtilmemis'
  createdAt: string
}

/** Oturumdaki kullanıcı (auth store) */
export interface AuthUser {
  uid: string
  email: string
  displayName: string
}

/** Firestore: users/{uid}/addresses/{id} */
export interface Address {
  id: string
  title: string
  firstName: string
  lastName: string
  phone: string
  city: string
  district: string
  neighborhood: string
  line: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id'>

/** Sepet satırı (istemci tarafı; fiyat bilgisi sunucudan gelen teklif ile doldurulur) */
export interface CartItem extends CartLineInput {
  key: string
  addedAt: string
}

/** Firestore: carts/{uid} */
export interface CartDoc {
  items: CartItem[]
  couponCode: string | null
  updatedAt: string
}

/** Firestore: favorites/{uid} */
export interface FavoritesDoc {
  productIds: number[]
  updatedAt: string
}

export type OrderStatus = 'Hazırlanıyor' | 'Kargoya Verildi' | 'Teslim Edildi' | 'İptal Edildi'

export interface OrderStatusEvent {
  status: OrderStatus
  at: string
}

/** Firestore: orders/{id} — yalnızca Express (firebase-admin) yazar */
export interface Order {
  id: string
  uid: string
  number: string
  createdAt: string
  status: OrderStatus
  history: OrderStatusEvent[]
  lines: QuoteLine[]
  subtotal: number
  campaignSavings: number
  couponDiscount: number
  couponCode: string | null
  shippingFee: number
  shippingName: string
  total: number
  address: AddressInput
  payment: { method: 'kart'; cardLast4: string; installments: number }
  trackingNumber: string
}

/** Ödeme formu (kart bilgisi sunucuya yalnızca son 4 hane olarak gider) */
export interface PaymentInput {
  cardName: string
  cardNumber: string
  expiry: string
  cvc: string
  installments: number
}

/** Firestore: reviews/{id} */
export interface Review {
  id: string
  uid: string
  productId: number
  productName: string
  authorName: string
  rating: number
  text: string
  createdAt: string
}

/** İstemcinin gönderdiği değerlendirme; ürün adı ve yazar sunucuda eklenir */
export type ReviewInput = Pick<Review, 'productId' | 'rating' | 'text'>

/** Firestore: coupons/{code} — çarktan kazanılan, yalnızca sahibinin kullanabildiği kupon (sunucu yazar) */
export interface PersonalCoupon extends Coupon {
  uid: string
  createdAt: string
  expiresAt: string
  used: boolean
  usedOrderId: string | null
}

/** GET /api/wheel */
export interface WheelState {
  slices: WheelSlice[]
  daysValid: number
  /** null: giriş yapılmamış */
  canSpin: boolean | null
  nextSpinAt: string | null
}

/** POST /api/wheel/spin */
export interface SpinResult {
  index: number
  slice: WheelSlice
  coupon: PersonalCoupon | null
  nextSpinAt: string
}
