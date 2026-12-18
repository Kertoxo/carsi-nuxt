<script setup lang="ts">
// İndirim kuponlarım: çarktan kazanılan kişisel kuponlar + herkese açık kampanya kuponları
import type { PersonalCoupon } from '~/types/user'
const account = useAccountStore()
const { applyCoupon } = useCart()
const toast = useToast()
const loaded = ref(false)
const failed = ref(false)
onMounted(async () => { try { await account.loadCoupons() } catch { failed.value = true } finally { loaded.value = true } })
const now = Date.now()
function status(c: PersonalCoupon): { label: string; tone: 'green' | 'gray' | 'red' } {
  if (c.used) return { label: 'Kullanıldı', tone: 'gray' }
  if (new Date(c.expiresAt).getTime() <= now) return { label: 'Süresi doldu', tone: 'red' }
  return { label: 'Geçerli', tone: 'green' }
}
async function use(code: string): Promise<void> {
  try { await applyCoupon(code); toast.success('Kupon sepetine uygulandı'); await navigateTo('/sepet') } catch (e) { toast.error(e instanceof Error ? e.message : 'Kupon uygulanamadı') }
}
const PUBLIC = [
  { code: 'HOSGELDIN', title: 'İlk siparişe %15 (en fazla 200 TL)' },
  { code: 'EFSANE50', title: '400 TL üzeri 50 TL indirim' },
  { code: 'KARGOBEDAVA', title: 'Kargo bedava' }
]
useSeoMeta({ title: 'İndirim Kuponlarım', robots: 'noindex' })
</script>

<template>
  <section class="acc-panel">
    <div class="acc-panel__head">
      <h1>İndirim Kuponlarım</h1>
      <AtomsButton size="sm" to="/cark"><AtomsIcon name="gift" :size="16" />Şans Çarkı</AtomsButton>
    </div>
    <div v-if="!loaded" class="acc-panel__load"><AtomsSpinner :size="24" /></div>
    <MoleculesEmptyState v-else-if="failed" icon="alert" title="Kuponlar yüklenemedi" />
    <MoleculesEmptyState v-else-if="!account.coupons.length" icon="gift" title="Henüz kazandığın bir kupon yok" text="Şans çarkını her gün çevirerek sana özel kupon kazanabilirsin." />
    <ul v-else class="kp">
      <li v-for="c in account.coupons" :key="c.code" class="kp__item" :class="{ 'kp__item--off': status(c).tone !== 'green' }">
        <div class="kp__val">{{ c.type === 'percent' ? `%${c.value}` : c.type === 'amount' ? `${c.value} TL` : 'Kargo' }}</div>
        <div class="kp__body">
          <b>{{ c.title }}</b>
          <span>Kod: <code>{{ c.code }}</code> · {{ c.minTotal ? `${c.minTotal} TL ve üzeri` : 'Alt limit yok' }}</span>
          <span>Son gün: {{ formatDate(c.expiresAt) }}</span>
        </div>
        <AtomsBadge :tone="status(c).tone" size="md">{{ status(c).label }}</AtomsBadge>
        <AtomsButton v-if="status(c).tone === 'green'" size="sm" variant="outline" @click="use(c.code)">Kullan</AtomsButton>
      </li>
    </ul>
    <h2 class="kp__h2">Herkese açık kuponlar</h2>
    <ul class="kp">
      <li v-for="c in PUBLIC" :key="c.code" class="kp__item">
        <div class="kp__val kp__val--pub"><AtomsIcon name="tag" :size="20" /></div>
        <div class="kp__body"><b>{{ c.title }}</b><span>Kod: <code>{{ c.code }}</code></span></div>
        <AtomsButton size="sm" variant="outline" @click="use(c.code)">Kullan</AtomsButton>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.kp { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.kp__item { display: grid; grid-template-columns: 76px 1fr auto auto; gap: 14px; align-items: center; border: 1px solid var(--c-border); border-radius: var(--radius-lg); padding: 10px 14px 10px 10px; }
.kp__item--off { opacity: .6; }
.kp__val { height: 60px; border-radius: var(--radius); background: var(--c-primary); color: #fff; font-weight: 700; font-size: 18px; display: grid; place-items: center; }
.kp__val--pub { background: var(--c-primary-soft); color: var(--c-primary-text); }
.kp__body { display: flex; flex-direction: column; gap: 2px; font-size: 13px; color: var(--c-text-2); }
.kp__body b { color: var(--c-text); font-size: 14px; }
.kp__h2 { font-size: 16px; margin: 24px 0 12px; }
@media (max-width: 640px) { .kp__item { grid-template-columns: 60px 1fr; } }
</style>
