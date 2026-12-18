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
const { user, ready, login, logout } = useAuth()
const { count, quote, loading: quoteLoading, setQuantity, remove, refresh, add } = useCart()
const { q, suggestions, popular, loading: suggestLoading } = useSearchSuggest()
const toast = useToast()
const { isDark, toggle: toggleTheme } = useTheme()

// --- Karşılaştırma çubuğu ---
const compare = useCompare()
const { byIds } = useProducts()
const { data: compareProducts } = byIds(compare.ids, 'compare-bar')
// Liste tarayıcıda tutulduğu için yalnızca mount sonrası gösterilir (SSR ile hydration farkı olmasın)
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const showCompare = computed(() => mounted.value && compare.ids.value.length > 0 && route.path !== '/karsilastir')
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
const { toggle: onFavorite } = useFavorites()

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
  <div class="site" :class="{ 'site--cmp': showCompare }">
    <a href="#main" class="skip">İçeriğe geç</a>
    <OrganismsHeader
      v-model:search="q" :user="user" :ready="ready" :cart-count="count" :fav-count="favorites.ids.length"
      :suggestions="suggestions" :popular="popular" :suggest-loading="suggestLoading" :dark="isDark"
      @search="onSearch" @pick="onPick" @open-cart="openCart" @open-menu="ui.openDrawer('mobileMenu')" @login="ui.openModal('login')" @logout="logout" @toggle-theme="toggleTheme"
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
      <OrganismsCompareBar
        v-if="showCompare" :products="(compareProducts ?? []).filter((p) => compare.ids.value.includes(p.id))" :max="COMPARE_MAX" :link="compare.link.value"
        @remove="compare.remove" @clear="compare.clear"
      />
      <OrganismsToastStack :toasts="ui.toasts" @close="ui.dismiss" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.site--cmp { padding-bottom: 72px; }
.site--cmp :deep(.tst) { bottom: 84px; }
.site { min-height: 100vh; display: flex; flex-direction: column; background: var(--c-surface); }
.site__main { flex: 1; }
.site__reg { text-align: center; margin: 16px 0 0; font-size: 14px; }
.site__reg a { color: var(--c-primary-text); font-weight: 700; }
.skip { position: absolute; left: -9999px; top: 0; }
.skip:focus { left: 8px; top: 8px; z-index: 3000; background: var(--c-surface); padding: 8px 12px; border-radius: var(--radius); box-shadow: var(--shadow); }
</style>
