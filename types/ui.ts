// Arayüz tipleri: ui store, toast, breadcrumb, form doğrulama.

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  message: string
  action?: { label: string; to: string }
}

export type DrawerName = 'miniCart' | 'mobileMenu' | 'mobileFilter'
export type ModalName = 'login' | 'address' | 'quickView'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface NavItem {
  label: string
  to: string
  highlight?: boolean
}

export type ValidationRule = (value: string) => string | true

export type FormErrors<K extends string> = Partial<Record<K, string>>

export interface SelectOption {
  value: string
  label: string
}

export interface FilterState {
  brands: string[]
  minPrice: number | null
  maxPrice: number | null
  minRating: number | null
  freeShipping: boolean
  inStock: boolean
}
