// Favori ekle/çıkar: giriş yoksa giriş modalını açar, sonucu bildirimle gösterir. (Sayfa / layout)
export function useFavorites() {
  const favorites = useFavoritesStore()
  const { requireLogin } = useAuth()
  const toast = useToast()
  async function toggle(id: number): Promise<void> {
    if (!requireLogin()) return
    try {
      const added = await favorites.toggle(id)
      toast.success(added ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', added ? { label: 'Favorilerim', to: '/hesabim/favorilerim' } : undefined)
    } catch {
      toast.error('Favoriler güncellenemedi')
    }
  }
  return { ids: computed(() => favorites.ids), toggle }
}
