<script setup lang="ts">
// Ödeme şablonu: logo + adım göstergesi + güvenli ödeme notu. Dikkat dağıtan menü yok.
import type { AddressInput } from '~/types/user'
const route = useRoute()
const ui = useUiStore()
const account = useAccountStore()
const toast = useToast()
const STEPS = [
  { label: 'Adres', to: '/odeme/adres' },
  { label: 'Kargo', to: '/odeme/kargo' },
  { label: 'Ödeme', to: '/odeme/odeme' }
]
const current = computed(() => Math.max(0, STEPS.findIndex((s) => route.path.startsWith(s.to))))
const reached = useState('checkout-reached', () => 0)
watch(current, (c) => { if (c > reached.value) reached.value = c }, { immediate: true })

const addrLoading = ref(false)
async function onSaveAddress(a: AddressInput): Promise<void> {
  addrLoading.value = true
  try {
    await account.saveAddress(a, ui.editingAddress?.id)
    ui.closeModal()
    toast.success('Adres kaydedildi')
  } catch { toast.error('Adres kaydedilemedi') } finally { addrLoading.value = false }
}
</script>

<template>
  <div class="lc">
    <header class="lc__head">
      <div class="container lc__head-in">
        <NuxtLink to="/" aria-label="Ana sayfa"><AtomsLogo :size="30" /></NuxtLink>
        <MoleculesStepIndicator class="lc__steps" :steps="STEPS" :current="current" :reached="reached" />
        <span class="lc__secure"><AtomsIcon name="lock" :size="16" />Güvenli Ödeme</span>
      </div>
    </header>
    <main id="main" class="container lc__main"><slot /></main>
    <ClientOnly>
      <MoleculesDialog :open="ui.modal === 'address'" :title="ui.editingAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle'" width="620px" @close="ui.closeModal">
        <OrganismsAddressForm :key="ui.editingAddress?.id ?? 'new'" :address="ui.editingAddress" :loading="addrLoading" @save="onSaveAddress" @cancel="ui.closeModal" />
      </MoleculesDialog>
      <OrganismsToastStack :toasts="ui.toasts" @close="ui.dismiss" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.lc { min-height: 100vh; background: var(--c-bg-2); }
.lc__head { background: var(--c-surface); border-bottom: 1px solid var(--c-border); }
.lc__head-in { display: flex; align-items: center; gap: 32px; padding-top: 16px; padding-bottom: 16px; }
.lc__steps { flex: 1; max-width: 560px; margin: 0 auto; }
.lc__secure { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--c-success-text); font-weight: 600; }
.lc__main { padding-top: 24px; padding-bottom: 48px; }
@media (max-width: 760px) { .lc__head-in { flex-wrap: wrap; gap: 12px; } .lc__steps { order: 3; flex-basis: 100%; } .lc__secure { margin-left: auto; } }
</style>
