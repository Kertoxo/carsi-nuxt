// Giriş zorunlu sayfalar (hesabım, ödeme). Firebase ilk kontrolü bitirene kadar bekler.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  if (!auth.ready) await new Promise<void>((resolve) => { const stop = watch(() => auth.ready, (r) => { if (r) { stop(); resolve() } }, { immediate: true }) })
  if (!auth.user) return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
})
