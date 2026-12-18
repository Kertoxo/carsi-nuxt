// Ödeme adımları: sepet boşsa sepete geri gönder
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const cart = useCartStore()
  if (!cart.loaded) await new Promise<void>((resolve) => { const stop = watch(() => cart.loaded, (l) => { if (l) { stop(); resolve() } }, { immediate: true }) })
  if (!cart.items.length) return navigateTo('/sepet')
})
