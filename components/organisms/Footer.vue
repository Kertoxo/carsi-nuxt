<script setup lang="ts">
import type { Category } from '~/types/catalog'
defineProps<{ categories: Category[] }>()
</script>

<template>
  <footer class="ft">
    <div class="ft__perks container">
      <div><AtomsIcon name="truck" :size="28" /><span><b>Hızlı Teslimat</b><small>400 TL üzeri kargo bedava</small></span></div>
      <div><AtomsIcon name="shield" :size="28" /><span><b>Güvenli Alışveriş</b><small>Fiyatlar sunucuda doğrulanır</small></span></div>
      <div><AtomsIcon name="package" :size="28" /><span><b>Kolay İade</b><small>15 gün içinde ücretsiz iade</small></span></div>
      <div><AtomsIcon name="message" :size="28" /><span><b>Müşteri Hizmetleri</b><small>Her gün 08:00–24:00</small></span></div>
    </div>
    <div class="ft__cols container">
      <section>
        <h2>Çarşı</h2>
        <NuxtLink to="/hakkimizda">Hakkımızda</NuxtLink>
        <NuxtLink to="/kampanyalar">Kampanyalar</NuxtLink>
        <NuxtLink to="/iletisim">İletişim</NuxtLink>
      </section>
      <section>
        <h2>Popüler Kategoriler</h2>
        <NuxtLink v-for="c in categories.slice(0, 6)" :key="c.id" :to="`/kategori/${c.slug}`">{{ c.name }}</NuxtLink>
      </section>
      <section>
        <h2>Yardım</h2>
        <NuxtLink to="/yardim">Sıkça Sorulan Sorular</NuxtLink>
        <NuxtLink to="/iade-kosullari">İade ve Değişim</NuxtLink>
        <NuxtLink to="/hesabim/siparislerim">Sipariş Takibi</NuxtLink>
      </section>
      <section>
        <h2>Yasal</h2>
        <NuxtLink to="/gizlilik-politikasi">Gizlilik Politikası</NuxtLink>
        <NuxtLink to="/kullanim-kosullari">Kullanım Koşulları</NuxtLink>
      </section>
    </div>
    <div class="ft__bottom">
      <div class="container ft__bottom-in">
        <AtomsLogo :size="22" />
        <p>©2026 Çarşı — Web Programlama dönem projesi. Eğitim amaçlıdır; gerçek bir mağaza değildir, satış yapılmaz.</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ft { background: var(--c-surface); border-top: 1px solid var(--c-border); margin-top: 48px; }
.ft__perks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; padding-top: 24px; padding-bottom: 24px; border-bottom: 1px solid var(--c-border); }
.ft__perks > div { display: flex; align-items: center; gap: 12px; color: var(--c-primary-text); }
.ft__perks span { display: flex; flex-direction: column; color: var(--c-text); font-size: 13px; }
.ft__perks small { color: var(--c-text-2); }
.ft__cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; padding-top: 28px; padding-bottom: 28px; }
.ft__cols section { display: flex; flex-direction: column; gap: 10px; font-size: 13px; color: var(--c-text-2); }
.ft__cols h2 { font-size: 15px; color: var(--c-text); margin: 0 0 4px; }
.ft__cols a:hover { color: var(--c-primary-text); }
.ft__bottom { background: var(--c-bg-2); }
.ft__bottom-in { display: flex; align-items: center; gap: 16px; padding-top: 16px; padding-bottom: 16px; font-size: 12px; color: var(--c-text-2); }
.ft__bottom p { margin: 0; }
@media (max-width: 1023px) { .ft__perks, .ft__cols { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .ft__perks { grid-template-columns: 1fr; } .ft__bottom-in { flex-direction: column; align-items: flex-start; } }
</style>
