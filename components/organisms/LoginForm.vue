<script setup lang="ts">
// Giriş formu (giriş sayfası ve giriş modalı ortak kullanır). Doğrulama burada, giriş işlemi üst katmanda.
defineProps<{ loading: boolean; error: string | null; disabled?: boolean }>()
const emit = defineEmits<{ submit: [v: { email: string; password: string }] }>()
const v = reactive({ email: '', password: '' })
const { errors, touch, validate } = useFormValidation(v, { email: [required('E-posta'), email], password: [required('Şifre')] })
const show = ref(false)
const onSubmit = (): void => { if (validate()) emit('submit', { ...v }) }
</script>

<template>
  <form class="lf" novalidate @submit.prevent="onSubmit">
    <p v-if="error" class="lf__err" role="alert"><AtomsIcon name="alert" :size="16" />{{ error }}</p>
    <MoleculesFormField label="E-posta" for="login-email" :error="errors.email">
      <AtomsInput id="login-email" v-model="v.email" type="email" autocomplete="email" inputmode="email" :invalid="!!errors.email" @blur="touch('email')" />
    </MoleculesFormField>
    <MoleculesFormField label="Şifre" for="login-password" :error="errors.password">
      <div class="lf__pw">
        <AtomsInput id="login-password" v-model="v.password" :type="show ? 'text' : 'password'" autocomplete="current-password" :invalid="!!errors.password" @blur="touch('password')" />
        <AtomsIconButton :label="show ? 'Şifreyi gizle' : 'Şifreyi göster'" class="lf__eye" @click="show = !show"><AtomsIcon name="eye" :size="18" /></AtomsIconButton>
      </div>
    </MoleculesFormField>
    <NuxtLink to="/sifremi-unuttum" class="lf__forgot">Şifremi unuttum</NuxtLink>
    <AtomsButton type="submit" block size="lg" :loading="loading" :disabled="disabled">Giriş Yap</AtomsButton>
  </form>
</template>

<style scoped>
.lf { display: flex; flex-direction: column; gap: 16px; }
.lf__err { margin: 0; display: flex; align-items: center; gap: 6px; padding: 10px 12px; border-radius: var(--radius); background: var(--c-danger-soft); color: var(--c-danger); font-size: 13px; }
.lf__pw { position: relative; }
.lf__eye { position: absolute; right: 4px; top: 4px; }
.lf__forgot { align-self: flex-end; font-size: 13px; color: var(--c-primary-text); margin-top: -6px; }
</style>
