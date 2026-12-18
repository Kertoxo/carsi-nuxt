// Ödeme akışının adımlar arası durumu: seçilen adres. (Kargo seçimi sepet store'unda, çünkü fiyatı etkiler.)
export const useCheckoutStore = defineStore('checkout', () => {
  const addressId = ref<string | null>(null)
  const placing = ref(false)
  const setAddress = (id: string | null): void => { addressId.value = id }
  const reset = (): void => { addressId.value = null; placing.value = false }
  return { addressId, placing, setAddress, reset }
})
