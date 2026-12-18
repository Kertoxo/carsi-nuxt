// Bildirim (toast) gösterme — ui store üzerinden. Sayfa ve layout'larda kullanılır.
import type { ToastKind } from '~/types/ui'

export function useToast() {
  const ui = useUiStore()
  return {
    show: (message: string, kind: ToastKind = 'info', action?: { label: string; to: string }) => ui.toast(message, kind, action),
    success: (message: string, action?: { label: string; to: string }) => ui.toast(message, 'success', action),
    error: (message: string) => ui.toast(message, 'error')
  }
}
