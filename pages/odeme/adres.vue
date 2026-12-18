<script setup lang="ts">
// Adım 1: teslimat adresi seçimi (Firestore users/{uid}/addresses)
const account = useAccountStore()
const checkout = useCheckoutStore()
const ui = useUiStore()
const loaded = ref(false)
onMounted(async () => {
  try { await account.loadAddresses() } finally { loaded.value = true }
})
// Seçili adres yoksa varsayılanı / ilkini seç
watch(() => account.addresses, (list) => {
  if (!list.some((a) => a.id === checkout.addressId)) checkout.setAddress(list.find((a) => a.isDefault)?.id ?? list[0]?.id ?? null)
}, { immediate: true })
useSeoMeta({ title: 'Teslimat Adresi', description: 'Siparişin için teslimat adresini seç.', robots: 'noindex' })
</script>

<template>
  <section class="step">
    <header class="step__head">
      <h1>Teslimat Adresi</h1>
      <AtomsButton variant="ghost" size="sm" @click="ui.openModal('address')"><AtomsIcon name="plus" :size="16" />Yeni Adres Ekle</AtomsButton>
    </header>
    <div v-if="!loaded" class="step__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="!account.addresses.length" icon="map-pin" title="Kayıtlı adresin yok" text="Siparişine devam etmek için bir teslimat adresi ekle.">
      <AtomsButton @click="ui.openModal('address')">Adres Ekle</AtomsButton>
    </MoleculesEmptyState>
    <div v-else class="step__grid" role="radiogroup" aria-label="Teslimat adresi">
      <MoleculesAddressCard
        v-for="a in account.addresses" :key="a.id" :address="a" selectable :selected="a.id === checkout.addressId"
        @select="checkout.setAddress(a.id)" @edit="ui.openModal('address', { address: a })" @remove="account.removeAddress(a.id)"
      />
    </div>
  </section>
</template>

<style scoped>
.step { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 20px; background: var(--c-surface); }
.step__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.step__head h1 { font-size: 20px; margin: 0; }
.step__grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.step__load { display: grid; place-items: center; padding: 32px; }
@media (max-width: 640px) { .step__grid { grid-template-columns: 1fr; } }
</style>
