<script setup lang="ts">
import type { Address, AddressInput } from '~/types/user'
// Adres ekle/düzenle formu (modal içinde kullanılır)
const props = withDefaults(defineProps<{ address?: Address | null; loading?: boolean }>(), { address: null, loading: false })
const emit = defineEmits<{ save: [a: AddressInput]; cancel: [] }>()
const CITIES = ['Adana', 'Ankara', 'Antalya', 'Bursa', 'Eskişehir', 'Gaziantep', 'İstanbul', 'İzmir', 'Kayseri', 'Kocaeli', 'Konya', 'Mersin', 'Samsun', 'Trabzon', 'Yalova']
const a = props.address
const v = reactive({
  title: a?.title ?? 'Ev', firstName: a?.firstName ?? '', lastName: a?.lastName ?? '', phone: a?.phone ?? '',
  city: a?.city ?? '', district: a?.district ?? '', neighborhood: a?.neighborhood ?? '', line: a?.line ?? ''
})
const isDefault = ref(a?.isDefault ?? false)
type F = keyof typeof v
const { errors, touch, validate } = useFormValidation<F>(v, {
  title: [required('Adres başlığı'), maxLength(30)],
  firstName: [required('Ad')], lastName: [required('Soyad')], phone: [required('Telefon'), phoneTR],
  city: [required('İl')], district: [required('İlçe')], neighborhood: [required('Mahalle')],
  line: [required('Adres'), minLength(10, 'Adres')]
})
const onSubmit = (): void => { if (validate()) emit('save', { ...v, isDefault: isDefault.value }) }
const cityOptions = CITIES.map((c) => ({ value: c, label: c }))
</script>

<template>
  <form class="af" novalidate @submit.prevent="onSubmit">
    <div class="af__grid">
      <MoleculesFormField label="Ad" for="a-fn" :error="errors.firstName" required><AtomsInput id="a-fn" v-model="v.firstName" autocomplete="given-name" :invalid="!!errors.firstName" @blur="touch('firstName')" /></MoleculesFormField>
      <MoleculesFormField label="Soyad" for="a-ln" :error="errors.lastName" required><AtomsInput id="a-ln" v-model="v.lastName" autocomplete="family-name" :invalid="!!errors.lastName" @blur="touch('lastName')" /></MoleculesFormField>
      <MoleculesFormField label="Telefon" for="a-ph" :error="errors.phone" required><AtomsInput id="a-ph" v-model="v.phone" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" autocomplete="tel" :invalid="!!errors.phone" @blur="touch('phone')" /></MoleculesFormField>
      <MoleculesFormField label="İl" for="a-city" :error="errors.city" required><AtomsSelect id="a-city" v-model="v.city" :options="cityOptions" placeholder="İl seçin" :invalid="!!errors.city" @change="touch('city')" /></MoleculesFormField>
      <MoleculesFormField label="İlçe" for="a-dist" :error="errors.district" required><AtomsInput id="a-dist" v-model="v.district" :invalid="!!errors.district" @blur="touch('district')" /></MoleculesFormField>
      <MoleculesFormField label="Mahalle" for="a-nb" :error="errors.neighborhood" required><AtomsInput id="a-nb" v-model="v.neighborhood" :invalid="!!errors.neighborhood" @blur="touch('neighborhood')" /></MoleculesFormField>
    </div>
    <MoleculesFormField label="Adres" for="a-line" :error="errors.line" required><AtomsTextarea id="a-line" v-model="v.line" :rows="3" :maxlength="250" placeholder="Cadde, sokak, bina ve daire bilgisi" :invalid="!!errors.line" @blur="touch('line')" /></MoleculesFormField>
    <MoleculesFormField label="Adres başlığı" for="a-title" :error="errors.title" required><AtomsInput id="a-title" v-model="v.title" placeholder="Ev, İş…" :invalid="!!errors.title" @blur="touch('title')" /></MoleculesFormField>
    <AtomsCheckbox v-model="isDefault" label="Varsayılan adresim olsun" />
    <div class="af__btns">
      <AtomsButton variant="ghost" @click="emit('cancel')">Vazgeç</AtomsButton>
      <AtomsButton type="submit" :loading="loading">Kaydet</AtomsButton>
    </div>
  </form>
</template>

<style scoped>
.af { display: flex; flex-direction: column; gap: 14px; }
.af__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.af__btns { display: flex; justify-content: flex-end; gap: 10px; }
@media (max-width: 560px) { .af__grid { grid-template-columns: 1fr; } }
</style>
