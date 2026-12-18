// Oturum başlatıcı: Firebase oturumu değişince sepet, favoriler ve hesap verileri buna göre yüklenir.
export default defineNuxtPlugin({
  name: 'session',
  dependsOn: ['firebase'],
  setup() {
    const auth = useAuthStore()
    const cart = useCartStore()
    const favorites = useFavoritesStore()
    const account = useAccountStore()
    useCatalogStore().loadRecent()
    useCompareStore().load()
    auth.init(async (user) => {
      account.reset()
      await Promise.all([cart.attach(user?.uid ?? null), favorites.attach(user?.uid ?? null)])
    })
  }
})
