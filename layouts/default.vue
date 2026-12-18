<script setup lang="ts">
// Varsayılan şablon: başlık + kategori menüsü + içerik + alt bilgi + çekmeceler/modallar.
// Layout "controller" gibi çalışır: store'ları okur, organism'lere props verir, emit'leri karşılar.
import type { Category, ProductDetail } from '~/types/catalog'
import type { AddressInput } from '~/types/user'
import { apiErrorMessage } from '~/composables/useApi'

const ui = useUiStore()
const catalog = useCatalogStore()
const favorites = useFavoritesStore()
const account = useAccountStore()
const { user, ready, login, logout, requireLogin } = useAuth()
const { count, quote, loading: quoteLoading, setQuantity, remove, refresh, add } = useCart()
const { q, suggestions, popular, loading: suggestLoading } = useSearchSuggest()
const toast = useToast()
const route = useRoute()
const router = useRouter()

// Kategoriler SSR'da bir kez çekilir (menü ve alt bilgi için)
const { data: cats } = await useFetch<{ data: Category[] }>('/categories', { baseURL: useRuntimeConfig().public.apiBase, key: 'layout-categories' })
watchEffect(() => { if (cats.value) catalog.setCategories(cats.value.data) })

watch(() => route.fullPath, () => { ui.closeDrawer(); ui.closeModal() })
watch(() => route.query.q, (v) => { if (typeof v === 'string') q.value = v }, { immediate: true })

const onSearch = (term: string): Promise<unknown> => router.push({ path: '/arama', query: { q: term } })
const onPick = (path: string): Promise<unknown> => router.push(path)
const openCart = async (): Promise<void> => { ui.openDrawer('miniCart'); await refresh() }

// --- Giriş modalı ---
const loginLoading = ref(false)
const loginError = ref<string | null>(null)
async function onLogin(v: { email: string; password: string }): Promise<void> {
  loginLoading.value = true
  loginError.value = await login(v.email, v.password)
  loginLoading.value = false
}
watch(() => ui.modal, () => (loginError.value = null))

// --- Hızlı önizleme ---
const qvProduct = ref<ProductDetail | null>(null)
const qvLoading = ref(false)
watch(() => [ui.modal, ui.quickViewId] as const, async ([m, id]) => {
  if (m !== 'quickView' || !id) return
  qvLoading.value = true
  qvProduct.value = null
  try { qvProduct.value = await useApi().request<ProductDetail>(`/products/${id}`) } catch (e) { toast.error(apiErrorMessage(e)); ui.closeModal() } finally { qvLoading.value = false }
})
async function onQuickAdd(v: { variant: Record<string, string>; quantity: number }): Promise<void> {
  if (!qvProduct.value) return
  ui.closeModal()
  await add(qvProduct.value.id, v.variant, v.quantity, qvProduct.value.name)
}
async function onFavorite(id: number): Promise<void> {
  if (!requireLogin()) return
  try {
    const added = await favorites.toggle(id)
    toast.success(added ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', added ? { label: 'Favorilerim', to: '/hesabim/favorilerim' } : undefined)
  } catch { toast.error('Favoriler güncellenemedi') }
}

// --- Adres modalı (hesabım > adreslerim ve ödeme adımı kullanır) ---
const addrLoading = ref(false)
async function onSaveAddress(a: AddressInput): Promise<void> {
  addrLoading.value = true
  try {
    await account.saveAddress(a, ui.editingAddress?.id)
    toast.success('Adres kaydedildi')
    ui.closeModal()
  } catch { toast.error('Adres kaydedilemedi') } finally { addrLoading.value = false }
}
</script>

<template>
  <div class="site">
    <a href="#main" class="skip">İçeriğe geç</a>
    <OrganismsHeader
      v-model:search="q" :user="user" :ready="ready" :cart-count="count" :fav-count="favorites.ids.length"
      :suggestions="suggestions" :popular="popular" :suggest-loading="suggestLoading"
      @search="onSearch" @pick="onPick" @open-cart="openCart" @open-menu="ui.openDrawer('mobileMenu')" @login="ui.openModal('login')" @logout="logout"
    />
    <OrganismsCategoryNav :categories="catalog.categories" />
    <main id="main" class="site__main">
      <slot />
    </main>
    <OrganismsFooter :categories="catalog.categories" />

    <ClientOnly>
      <OrganismsMiniCart :open="ui.drawer === 'miniCart'" :quote="quote" :loading="quoteLoading" :count="count" @close="ui.closeDrawer" @quantity="setQuantity" @remove="remove" />
      <OrganismsMobileMenu :open="ui.drawer === 'mobileMenu'" :categories="catalog.categories" :user="user" @close="ui.closeDrawer" @login="ui.openModal('login')" @logout="logout" />
      <MoleculesDialog :open="ui.modal === 'login'" title="Giriş Yap" width="420px" @close="ui.closeModal">
        <OrganismsLoginForm :loading="loginLoading" :error="loginError" @submit="onLogin" />
        <p class="site__reg">Hesabın yok mu? <NuxtLink to="/kayit">Üye Ol</NuxtLink></p>
      </MoleculesDialog>
      <MoleculesDialog :open="ui.modal === 'quickView'" title="Hızlı Bakış" width="760px" @close="ui.closeModal">
        <OrganismsQuickView :product="qvProduct" :loading="qvLoading" :favorite="!!qvProduct && favorites.ids.includes(qvProduct.id)" @add="onQuickAdd" @favorite="onFavorite" />
      </MoleculesDialog>
      <MoleculesDialog :open="ui.modal === 'address'" :title="ui.editingAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle'" width="620px" @close="ui.closeModal">
        <OrganismsAddressForm :key="ui.editingAddress?.id ?? 'new'" :address="ui.editingAddress" :loading="addrLoading" @save="onSaveAddress" @cancel="ui.closeModal" />
      </MoleculesDialog>
      <OrganismsToastStack :toasts="ui.toasts" @close="ui.dismiss" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.site { min-height: 100vh; display: flex; flex-direction: column; background: #fff; }
.site__main { flex: 1; }
.site__reg { text-align: center; margin: 16px 0 0; font-size: 14px; }
.site__reg a { color: var(--c-primary); font-weight: 700; }
.skip { position: absolute; left: -9999px; top: 0; }
.skip:focus { left: 8px; top: 8px; z-index: 3000; background: #fff; padding: 8px 12px; border-radius: var(--radius); box-shadow: var(--shadow); }
</style>
