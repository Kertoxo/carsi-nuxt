<script setup lang="ts">
// Üye ol formu: ad, soyad, telefon, e-posta, şifre (+tekrar), sözleşme onayı. Kayıt işlemi üst katmanda.
defineProps<{ loading: boolean; error: string | null; disabled?: boolean }>()
const emit = defineEmits<{ submit: [v: { firstName: string; lastName: string; phone: string; email: string; password: string }] }>()
const v = reactive({ firstName: '', lastName: '', phone: '', email: '', password: '', password2: '' })
const terms = ref(false)
const termsError = ref<string | null>(null)
const { errors, touch, validate } = useFormValidation(v, {
  firstName: [required('Ad'), maxLength(40)],
  lastName: [required('Soyad'), maxLength(40)],
  phone: [required('Telefon'), phoneTR],
  email: [required('E-posta'), email],
  password: [required('Şifre'), password],
  password2: [required('Şifre tekrarı'), sameAs(() => v.password, 'Şifreler')]
})
const strength = computed(() => {
  const p = v.password
  let s = 0
  if (p.length >= 8) s++
  if (/\d/.test(p) && /[a-zçğıöşü]/i.test(p)) s++
  if (/[A-ZÇĞİÖŞÜ]/.test(p) && /[a-zçğıöşü]/.test(p)) s++
  if (/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(p) || p.length >= 12) s++
  return s
})
const STR = ['Çok zayıf', 'Zayıf', 'Orta', 'İyi', 'Güçlü']
function onSubmit(): void {
  termsError.value = terms.value ? null : 'Üyelik sözleşmesini onaylamalısın'
  if (validate() && terms.value) {
    const { password2: _p, ...rest } = v
    emit('submit', rest)
  }
}
</script>

<template>
  <form class="rf" novalidate @submit.prevent="onSubmit">
    <p v-if="error" class="rf__err" role="alert"><AtomsIcon name="alert" :size="16" />{{ error }}</p>
    <div class="rf__two">
      <MoleculesFormField label="Ad" for="r-fn" :error="errors.firstName" required><AtomsInput id="r-fn" v-model="v.firstName" autocomplete="given-name" :invalid="!!errors.firstName" @blur="touch('firstName')" /></MoleculesFormField>
      <MoleculesFormField label="Soyad" for="r-ln" :error="errors.lastName" required><AtomsInput id="r-ln" v-model="v.lastName" autocomplete="family-name" :invalid="!!errors.lastName" @blur="touch('lastName')" /></MoleculesFormField>
    </div>
    <MoleculesFormField label="Cep Telefonu" for="r-ph" :error="errors.phone" required><AtomsInput id="r-ph" v-model="v.phone" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" autocomplete="tel" :invalid="!!errors.phone" @blur="touch('phone')" /></MoleculesFormField>
    <MoleculesFormField label="E-posta" for="r-em" :error="errors.email" required><AtomsInput id="r-em" v-model="v.email" type="email" inputmode="email" autocomplete="email" :invalid="!!errors.email" @blur="touch('email')" /></MoleculesFormField>
    <MoleculesFormField label="Şifre" for="r-pw" :error="errors.password" hint="En az 8 karakter, harf ve rakam" required>
      <AtomsInput id="r-pw" v-model="v.password" type="password" autocomplete="new-password" :invalid="!!errors.password" @blur="touch('password')" />
    </MoleculesFormField>
    <div v-if="v.password" class="rf__str" :data-s="strength" aria-live="polite">
      <span v-for="i in 4" :key="i" :class="{ on: i <= strength }" /><small>{{ STR[strength] }}</small>
    </div>
    <MoleculesFormField label="Şifre (tekrar)" for="r-pw2" :error="errors.password2" required><AtomsInput id="r-pw2" v-model="v.password2" type="password" autocomplete="new-password" :invalid="!!errors.password2" @blur="touch('password2')" /></MoleculesFormField>
    <AtomsCheckbox id="r-terms" v-model="terms" label="Üyelik sözleşmesini ve kişisel verilerin işlenmesine ilişkin aydınlatma metnini okudum." />
    <p v-if="termsError" class="rf__err rf__err--inline" role="alert">{{ termsError }}</p>
    <AtomsButton type="submit" block size="lg" :loading="loading" :disabled="disabled">Üye Ol</AtomsButton>
  </form>
</template>

<style scoped>
.rf { display: flex; flex-direction: column; gap: 14px; }
.rf__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.rf__err { margin: 0; display: flex; align-items: center; gap: 6px; padding: 10px 12px; border-radius: var(--radius); background: var(--c-danger-soft); color: var(--c-danger); font-size: 13px; }
.rf__err--inline { padding: 0; background: none; margin-top: -8px; }
.rf__str { display: flex; gap: 4px; align-items: center; margin-top: -6px; }
.rf__str span { flex: 1; height: 4px; border-radius: 2px; background: var(--c-border); }
.rf__str[data-s="1"] span.on { background: var(--c-danger); }
.rf__str[data-s="2"] span.on { background: #f5a623; }
.rf__str[data-s="3"] span.on, .rf__str[data-s="4"] span.on { background: #0a8f45; }
.rf__str small { width: 70px; text-align: right; color: var(--c-text-2); }
</style>
