// Sepet işlemleri + kullanıcı geri bildirimi. Fiyat teklifi için oturum belirteci (ilk sipariş kuponu) eklenir.
import type { ProductSummary } from '~/types/catalog'
import { apiErrorMessage } from './useApi'

export function useCart() {
  const cart = useCartStore()
  const auth = useAuthStore()
  const ui = useUiStore()
  const toast = useToast()

  const refresh = async (): Promise<void> => {
    try {
      await cart.refreshQuote(await auth.idToken())
    } catch (e) {
      toast.error(apiErrorMessage(e, 'Sepet fiyatları alınamadı'))
    }
  }

  async function add(productId: number, variant: Record<string, string> = {}, quantity = 1, name?: string): Promise<void> {
    await cart.add(productId, variant, quantity)
    toast.success(name ? `${name} sepete eklendi` : 'Ürün sepete eklendi', { label: 'Sepete git', to: '/sepet' })
    await refresh()
  }

  /** Karttan "Sepete Ekle": varyant gerekiyorsa hızlı önizlemeyi aç */
  async function addFromCard(p: ProductSummary): Promise<void> {
    if (p.hasVariants) ui.openModal('quickView', { productId: p.id })
    else await add(p.id, {}, 1, p.name)
  }

  const setQuantity = async (i: number, n: number): Promise<void> => { await cart.setQuantity(i, n); await refresh() }
  const remove = async (i: number): Promise<void> => { await cart.remove(i); await refresh(); toast.show('Ürün sepetten çıkarıldı') }

  async function applyCoupon(code: string | null): Promise<void> {
    await cart.setCoupon(code)
    await refresh()
    if (code && cart.quote?.couponError) {
      const err = cart.quote.couponError
      await cart.setCoupon(null)
      await refresh()
      throw new Error(err)
    }
  }

  return { cart, count: computed(() => cart.count), quote: computed(() => cart.quote), loading: computed(() => cart.quoteLoading), refresh, add, addFromCard, setQuantity, remove, applyCoupon }
}
