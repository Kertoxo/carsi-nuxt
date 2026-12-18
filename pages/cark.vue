<script setup lang="ts">
// Şans çarkı (CSR): giriş yapan kullanıcı günde bir kez çevirir. Sonucu Express belirler, kupon Firestore'a sunucu yazar.
import type { SpinResult, WheelState } from '~/types/user'
const { user, ready, requireLogin } = useAuth()
const auth = useAuthStore()
const { applyCoupon } = useCart()
const toast = useToast()

const state = ref<WheelState | null>(null)
const loadError = ref<string | null>(null)
async function load(): Promise<void> {
  loadError.value = null
  try { state.value = await useApi().request<WheelState>('/wheel', { token: await auth.idToken() }) } catch (e) { loadError.value = apiErrorMessage(e) }
}
watch(ready, (r) => { if (r) load() }, { immediate: true })
watch(user, () => { if (ready.value) load() })

const target = ref<number | null>(null)
const spinning = ref(false)
const result = ref<SpinResult | null>(null)
const showResult = ref(false)
async function spin(): Promise<void> {
  if (!requireLogin('/cark') || spinning.value) return
  spinning.value = true
  try {
    const r = await useApi().request<SpinResult>('/wheel/spin', { method: 'POST', token: await auth.idToken() })
    result.value = r
    target.value = null
    await nextTick()
    target.value = r.index
  } catch (e) {
    spinning.value = false
    toast.error(apiErrorMessage(e))
    await load()
  }
}
function onDone(): void {
  if (!spinning.value) return
  spinning.value = false
  showResult.value = true
  if (state.value && result.value) state.value = { ...state.value, canSpin: false, nextSpinAt: result.value.nextSpinAt }
}
async function useNow(): Promise<void> {
  const code = result.value?.coupon?.code
  if (!code) return
  try { await applyCoupon(code); toast.success('Kupon sepetine uygulandı') } catch (e) { toast.error(e instanceof Error ? e.message : 'Kupon uygulanamadı') }
  showResult.value = false
  await navigateTo('/sepet')
}
async function copy(code: string): Promise<void> {
  try { await navigator.clipboard.writeText(code); toast.success('Kupon kodu kopyalandı') } catch { /* izin yok */ }
}
const total = computed(() => state.value?.slices.reduce((s, x) => s + x.weight, 0) ?? 1)
const pct = (w: number): string => `%${((w / total.value) * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`
useSeoMeta({ title: 'Şans Çarkı', description: 'Her gün çarkı çevir, indirim kuponu kazan.' })
</script>

<template>
  <div class="container wh">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Şans Çarkı' }]" />
    <div class="wh__grid">
      <section class="wh__main">
        <h1>Şans Çarkı</h1>
        <p class="wh__lead">Her gün bir kez çevir; kazandığın kupon {{ state?.daysValid ?? 7 }} gün boyunca yalnızca senin hesabında geçerli.</p>
        <MoleculesEmptyState v-if="loadError" icon="alert" :title="loadError"><AtomsButton @click="load">Tekrar dene</AtomsButton></MoleculesEmptyState>
        <template v-else-if="state">
          <OrganismsSpinWheel :slices="state.slices" :target="target" @done="onDone" />
          <div class="wh__cta">
            <AtomsButton v-if="!user" size="lg" @click="spin">Giriş yap ve çevir</AtomsButton>
            <AtomsButton v-else-if="state.canSpin !== false" size="lg" :loading="spinning" @click="spin">Çarkı Çevir</AtomsButton>
            <p v-else class="wh__wait"><AtomsIcon name="clock" :size="16" />Bugünkü hakkını kullandın.
              <span v-if="state.nextSpinAt">Yeni hak: <MoleculesCountdown :until="state.nextSpinAt" /></span>
            </p>
            <NuxtLink v-if="user" to="/hesabim/kuponlarim" class="wh__link">Kuponlarım</NuxtLink>
          </div>
        </template>
        <div v-else class="wh__load"><AtomsSpinner :size="28" /></div>
      </section>
      <aside v-if="state" class="wh__odds">
        <h2>Kazanma olasılıkları</h2>
        <p class="wh__note">Dilimler eşit görünür ama olasılıklar farklıdır. Sonucu sunucu belirler.</p>
        <table>
          <thead><tr><th scope="col">Ödül</th><th scope="col">Şart</th><th scope="col">Olasılık</th></tr></thead>
          <tbody>
            <tr v-for="s in state.slices" :key="s.id">
              <td><span class="wh__dot" :style="{ background: s.color }" />{{ s.label }} {{ s.sub }}</td>
              <td>{{ s.reward ? (s.reward.minTotal ? `${s.reward.minTotal} TL üzeri` : 'Şartsız') : '—' }}</td>
              <td>{{ pct(s.weight) }}</td>
            </tr>
          </tbody>
        </table>
      </aside>
    </div>
    <MoleculesDialog :open="showResult" :title="result?.coupon ? 'Tebrikler!' : 'Bu sefer olmadı'" width="420px" @close="showResult = false">
      <div v-if="result" class="wh__res">
        <template v-if="result.coupon">
          <p><b>{{ result.coupon.title }}</b> kazandın.</p>
          <button type="button" class="wh__code" :aria-label="`Kupon kodu ${result.coupon.code}, kopyala`" @click="copy(result.coupon.code)">{{ result.coupon.code }} <AtomsIcon name="tag" :size="16" /></button>
          <p class="wh__small">{{ formatDate(result.coupon.expiresAt) }} tarihine kadar geçerli{{ result.coupon.minTotal ? ` · ${result.coupon.minTotal} TL ve üzeri sepetlerde` : '' }}.</p>
          <AtomsButton block @click="useNow">Sepette Kullan</AtomsButton>
        </template>
        <template v-else>
          <p>Yarın yeni bir hakkın olacak. Kampanyalara göz atmayı unutma!</p>
          <AtomsButton block to="/kampanyalar" @click="showResult = false">Kampanyalara Git</AtomsButton>
        </template>
      </div>
    </MoleculesDialog>
  </div>
</template>

<style scoped>
.wh { padding-bottom: 32px; }
.wh__grid { display: grid; grid-template-columns: 1fr 360px; gap: 28px; align-items: start; }
.wh__main { text-align: center; }
.wh__main h1 { margin: 8px 0 4px; font-size: 26px; }
.wh__lead { margin: 0 0 28px; color: var(--c-text-2); }
.wh__cta { margin-top: 24px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.wh__wait { margin: 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center; color: var(--c-text-2); }
.wh__link { color: var(--c-primary-text); font-weight: 600; }
.wh__load { display: grid; place-items: center; padding: 64px; }
.wh__odds { border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 18px; }
.wh__odds h2 { margin: 0 0 4px; font-size: 16px; }
.wh__note { margin: 0 0 12px; font-size: 12px; color: var(--c-text-2); }
.wh__odds table { width: 100%; border-collapse: collapse; font-size: 13px; }
.wh__odds th, .wh__odds td { text-align: left; padding: 7px 4px; border-bottom: 1px solid var(--c-border); }
.wh__odds th { color: var(--c-text-2); font-weight: 600; }
.wh__dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: middle; border: 1px solid var(--c-border); }
.wh__res { display: flex; flex-direction: column; gap: 12px; text-align: center; }
.wh__res p { margin: 0; }
.wh__code { align-self: center; display: inline-flex; gap: 8px; align-items: center; font: inherit; font-size: 22px; font-weight: 700; letter-spacing: 2px; color: var(--c-primary-text); background: var(--c-primary-soft); border: 2px dashed var(--c-primary); border-radius: var(--radius); padding: 10px 18px; cursor: pointer; }
.wh__small { font-size: 12px; color: var(--c-text-2); }
@media (max-width: 900px) { .wh__grid { grid-template-columns: 1fr; } }
</style>
