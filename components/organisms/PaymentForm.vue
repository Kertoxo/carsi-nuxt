<script setup lang="ts">
import type { PaymentInput } from '~/types/user'
// Kart formu: doğrulama burada, gönderilecek veri üst bileşene emit edilir.
// Not: tam kart numarası hiçbir yere kaydedilmez; sayfa sunucuya yalnızca son 4 haneyi yollar.
const props = withDefaults(defineProps<{ total: number; loading?: boolean; disabled?: boolean }>(), { loading: false, disabled: false })
const emit = defineEmits<{ submit: [p: PaymentInput] }>()
const v = reactive({ cardName: '', cardNumber: '', expiry: '', cvc: '' })
const installments = ref('1')
const agree = ref(false)
const agreeError = ref<string | null>(null)
type F = keyof typeof v
const { errors, touch, validate } = useFormValidation<F>(v, {
  cardName: [required('Kart üzerindeki isim'), minLength(3, 'İsim')],
  cardNumber: [required('Kart numarası'), cardNumber],
  expiry: [required('Son kullanma tarihi'), expiry()],
  cvc: [required('CVC'), cvc]
})
// Yazarken biçimlendir: "1234 5678 ..." ve "AA/YY"
function onCard(val: string): void { v.cardNumber = groupCardNumber(val) }
function onExpiry(val: string): void {
  const d = val.replace(/\D/g, '').slice(0, 4)
  v.expiry = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
const INST = [1, 2, 3, 6]
const instOptions = computed(() => INST.map((n) => ({
  value: String(n),
  label: n === 1 ? `Tek Çekim — ${formatPrice(props.total)}` : `${n} Taksit × ${formatPrice(Math.round((props.total / n) * 100) / 100)}`
})))
const brand = computed(() => {
  const d = v.cardNumber.replace(/\D/g, '')
  return d.startsWith('4') ? 'VISA' : /^5[1-5]/.test(d) ? 'Mastercard' : d.startsWith('9792') ? 'Troy' : ''
})
function onSubmit(): void {
  agreeError.value = agree.value ? null : 'Devam etmek için sözleşmeyi onaylamalısın'
  if (validate() && agree.value) emit('submit', { ...v, installments: Number(installments.value) })
}
</script>

<template>
  <form class="pf" novalidate @submit.prevent="onSubmit">
    <div class="pf__card" aria-hidden="true">
      <span class="pf__chip" />
      <span class="pf__brand">{{ brand }}</span>
      <span class="pf__num">{{ v.cardNumber || '•••• •••• •••• ••••' }}</span>
      <span class="pf__row"><span>{{ v.cardName.toLocaleUpperCase('tr-TR') || 'AD SOYAD' }}</span><span>{{ v.expiry || 'AA/YY' }}</span></span>
    </div>
    <div class="pf__fields">
      <MoleculesFormField label="Kart Üzerindeki İsim" for="p-name" :error="errors.cardName" required>
        <AtomsInput id="p-name" v-model="v.cardName" autocomplete="cc-name" :invalid="!!errors.cardName" @blur="touch('cardName')" />
      </MoleculesFormField>
      <MoleculesFormField label="Kart Numarası" for="p-num" :error="errors.cardNumber" required>
        <AtomsInput id="p-num" :model-value="v.cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" :maxlength="19" :invalid="!!errors.cardNumber" @update:model-value="onCard" @blur="touch('cardNumber')" />
      </MoleculesFormField>
      <div class="pf__two">
        <MoleculesFormField label="Son Kullanma" for="p-exp" :error="errors.expiry" required>
          <AtomsInput id="p-exp" :model-value="v.expiry" inputmode="numeric" autocomplete="cc-exp" placeholder="AA/YY" :maxlength="5" :invalid="!!errors.expiry" @update:model-value="onExpiry" @blur="touch('expiry')" />
        </MoleculesFormField>
        <MoleculesFormField label="CVC" for="p-cvc" :error="errors.cvc" required>
          <AtomsInput id="p-cvc" v-model="v.cvc" type="password" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" :maxlength="3" :invalid="!!errors.cvc" @blur="touch('cvc')" />
        </MoleculesFormField>
      </div>
      <MoleculesFormField label="Taksit Seçenekleri" for="p-inst">
        <AtomsSelect id="p-inst" v-model="installments" :options="instOptions" />
      </MoleculesFormField>
      <AtomsCheckbox id="p-agree" v-model="agree" label="Ön bilgilendirme formunu ve mesafeli satış sözleşmesini okudum, onaylıyorum." />
      <p v-if="agreeError" class="pf__err" role="alert">{{ agreeError }}</p>
      <p class="pf__note"><AtomsIcon name="lock" :size="14" />Bu bir demo projedir: gerçek ödeme alınmaz, kart numarası saklanmaz (yalnızca son 4 hane).</p>
      <AtomsButton type="submit" size="lg" block :loading="loading" :disabled="disabled">{{ formatPrice(total) }} Öde ve Siparişi Tamamla</AtomsButton>
    </div>
  </form>
</template>

<style scoped>
.pf { display: grid; grid-template-columns: 300px 1fr; gap: 28px; align-items: start; }
.pf__card { aspect-ratio: 1.586; border-radius: 14px; padding: 18px; color: #fff; background: linear-gradient(135deg, #2b2f3a, #f27a1a); display: flex; flex-direction: column; justify-content: space-between; position: relative; box-shadow: 0 8px 24px rgba(0,0,0,.15); }
.pf__chip { width: 40px; height: 30px; border-radius: 6px; background: linear-gradient(135deg, #e9d48a, #b99a3f); }
.pf__brand { position: absolute; top: 18px; right: 18px; font-weight: 700; font-style: italic; }
.pf__num { font-size: 19px; letter-spacing: 2px; font-variant-numeric: tabular-nums; }
.pf__row { display: flex; justify-content: space-between; font-size: 12px; text-transform: uppercase; opacity: .9; }
.pf__fields { display: flex; flex-direction: column; gap: 12px; }
.pf__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pf__err { margin: -6px 0 0; color: var(--c-danger); font-size: 13px; }
.pf__note { margin: 0; font-size: 12px; color: var(--c-text-2); display: flex; gap: 6px; align-items: center; }
@media (max-width: 760px) { .pf { grid-template-columns: 1fr; } .pf__card { max-width: 300px; } }
</style>
