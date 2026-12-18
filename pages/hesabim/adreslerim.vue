<script setup lang="ts">
// Adres bilgilerim: ekle / düzenle (default layout'taki adres modalı) / sil (onaylı)
import type { Address } from '~/types/user'
const account = useAccountStore()
const ui = useUiStore()
const toast = useToast()
const loaded = ref(false)
onMounted(async () => { try { await account.loadAddresses() } finally { loaded.value = true } })
const toRemove = ref<Address | null>(null)
async function confirmRemove(): Promise<void> {
  if (!toRemove.value) return
  try { await account.removeAddress(toRemove.value.id); toast.show('Adres silindi') } catch { toast.error('Adres silinemedi') } finally { toRemove.value = null }
}
useSeoMeta({ title: 'Adres Bilgilerim', robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head">
      <h1>Adres Bilgilerim</h1>
      <AtomsButton size="sm" @click="ui.openModal('address')"><AtomsIcon name="plus" :size="16" />Yeni Adres Ekle</AtomsButton>
    </div>
    <div v-if="!loaded" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="!account.addresses.length" icon="map-pin" title="Kayıtlı adresin yok" text="Hızlı sipariş için bir teslimat adresi ekle." />
    <div v-else class="adr__grid">
      <MoleculesAddressCard v-for="a in account.addresses" :key="a.id" :address="a" @edit="ui.openModal('address', { address: a })" @remove="toRemove = a" />
    </div>
    <MoleculesDialog :open="!!toRemove" title="Adresi sil" width="420px" @close="toRemove = null">
      <p>"{{ toRemove?.title }}" adresini silmek istediğine emin misin?</p>
      <div class="adr__btns"><AtomsButton variant="ghost" @click="toRemove = null">Vazgeç</AtomsButton><AtomsButton @click="confirmRemove">Sil</AtomsButton></div>
    </MoleculesDialog>
  </section>
</template>

<style scoped>
.adr__grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.adr__btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
@media (max-width: 640px) { .adr__grid { grid-template-columns: 1fr; } }
</style>
