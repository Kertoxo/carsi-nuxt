// Arayüz durumu: çekmeceler, modallar, bildirimler. Layout bu durumu okuyup organism'lere props olarak verir.
import type { DrawerName, ModalName, Toast, ToastKind } from '~/types/ui'
import type { Address } from '~/types/user'

export const useUiStore = defineStore('ui', () => {
  const drawer = ref<DrawerName | null>(null)
  const modal = ref<ModalName | null>(null)
  const quickViewId = ref<number | null>(null)
  const editingAddress = ref<Address | null>(null)
  /** Giriş modalından sonra gidilecek/yapılacak şey */
  const afterLogin = ref<string | null>(null)
  const toasts = ref<Toast[]>([])
  let seq = 0

  const openDrawer = (d: DrawerName): void => { modal.value = null; drawer.value = d }
  const closeDrawer = (): void => { drawer.value = null }
  function openModal(m: ModalName, opts: { productId?: number; address?: Address | null; afterLogin?: string } = {}): void {
    drawer.value = null
    if (m === 'quickView') quickViewId.value = opts.productId ?? null
    if (m === 'address') editingAddress.value = opts.address ?? null
    if (m === 'login') afterLogin.value = opts.afterLogin ?? null
    modal.value = m
  }
  const closeModal = (): void => { modal.value = null }

  function toast(message: string, kind: ToastKind = 'info', action?: { label: string; to: string }): void {
    const id = ++seq
    toasts.value = [...toasts.value.slice(-2), { id, kind, message, action }]
    if (import.meta.client) setTimeout(() => dismiss(id), kind === 'error' ? 5000 : 3200)
  }
  const dismiss = (id: number): void => { toasts.value = toasts.value.filter((t) => t.id !== id) }

  return { drawer, modal, quickViewId, editingAddress, afterLogin, toasts, openDrawer, closeDrawer, openModal, closeModal, toast, dismiss }
})
