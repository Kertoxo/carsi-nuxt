// Giriş/kayıt/çıkış akışları: auth store + bildirim + yönlendirme. Sayfa ve layout'larda kullanılır.
export function useAuth() {
  const auth = useAuthStore()
  const ui = useUiStore()
  const toast = useToast()
  const router = useRouter()

  async function login(email: string, password: string, redirect?: string | null): Promise<string | null> {
    try {
      await auth.login(email, password)
      ui.closeModal()
      toast.success('Giriş yapıldı')
      const to = safeRedirect(redirect ?? ui.afterLogin)
      if (to) await router.push(to)
      return null
    } catch (e) {
      return authErrorMessage(e)
    }
  }

  async function logout(): Promise<void> {
    await auth.logout()
    toast.show('Çıkış yapıldı')
    if (useRoute().path.startsWith('/hesabim') || useRoute().path.startsWith('/odeme')) await router.push('/')
  }

  /** Giriş gerektiren bir işlem: giriş yoksa modal açar ve false döner */
  function requireLogin(afterLogin?: string): boolean {
    if (auth.user) return true
    ui.openModal('login', { afterLogin })
    return false
  }

  return { user: computed(() => auth.user), ready: computed(() => auth.ready), available: computed(() => auth.available), login, logout, requireLogin }
}

/** Açık yönlendirme açığını önler: yalnızca site içi yollar ("/..." ama "//..." değil) kabul edilir */
export function safeRedirect(to: string | null | undefined): string | null {
  if (!to || typeof to !== 'string') return null
  if (!to.startsWith('/') || to.startsWith('//') || to.startsWith('/\\')) return null
  return to
}
