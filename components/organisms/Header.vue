<script setup lang="ts">
import type { SearchSuggestion } from '~/types/api'
import type { AuthUser } from '~/types/user'
// Site başlığı. Tüm veri props ile gelir; kullanıcı etkileşimleri emit edilir (layout karşılar).
const search = defineModel<string>('search', { default: '' })
defineProps<{ user: AuthUser | null; cartCount: number; favCount: number; suggestions: SearchSuggestion | null; popular: string[]; suggestLoading: boolean; ready: boolean; dark?: boolean }>()
const emit = defineEmits<{ search: [q: string]; pick: [path: string]; openCart: []; openMenu: []; login: []; logout: []; toggleTheme: [] }>()
</script>

<template>
  <header class="hd">
    <div class="hd__top container">
      <NuxtLink to="/cark" class="hd__wheel">Şans Çarkı</NuxtLink>
      <NuxtLink to="/kampanyalar">Kampanyalar</NuxtLink>
      <NuxtLink to="/yardim">Yardım &amp; Destek</NuxtLink>
      <NuxtLink to="/hakkimizda">Hakkımızda</NuxtLink>
      <button type="button" class="hd__theme" :aria-pressed="!!dark" :aria-label="dark ? 'Açık temaya geç' : 'Koyu temaya geç'" @click="emit('toggleTheme')">
        <AtomsIcon :name="dark ? 'sun' : 'moon'" :size="14" />{{ dark ? 'Açık tema' : 'Koyu tema' }}
      </button>
    </div>
    <div class="hd__main container">
      <AtomsIconButton label="Menüyü aç" class="hd__burger" @click="emit('openMenu')"><AtomsIcon name="menu" :size="24" /></AtomsIconButton>
      <NuxtLink to="/" class="hd__logo" aria-label="Çarşı ana sayfa"><AtomsLogo :size="34" /></NuxtLink>
      <div class="hd__search">
        <OrganismsSearchBox v-model="search" :suggestions="suggestions" :popular="popular" :loading="suggestLoading" @search="emit('search', $event)" @pick="emit('pick', $event)" />
      </div>
      <nav class="hd__actions" aria-label="Hesap">
        <div v-if="ready && user" class="hd__user">
          <NuxtLink to="/hesabim" class="hd__act" aria-label="Hesabım"><AtomsIcon name="user" /><span class="hd__lbl">Hesabım</span></NuxtLink>
          <div class="hd__menu">
            <p class="hd__hello">{{ user.displayName || user.email }}</p>
            <NuxtLink to="/hesabim/siparislerim">Siparişlerim</NuxtLink>
            <NuxtLink to="/hesabim/degerlendirmelerim">Değerlendirmelerim</NuxtLink>
            <NuxtLink to="/hesabim/adreslerim">Adreslerim</NuxtLink>
            <NuxtLink to="/hesabim">Kullanıcı Bilgilerim</NuxtLink>
            <button type="button" @click="emit('logout')"><AtomsIcon name="logout" :size="16" />Çıkış Yap</button>
          </div>
        </div>
        <button v-else type="button" class="hd__act" aria-label="Giriş Yap" @click="emit('login')"><AtomsIcon name="user" /><span class="hd__lbl">Giriş Yap</span></button>
        <NuxtLink to="/hesabim/favorilerim" class="hd__act hd__fav" :aria-label="favCount ? `Favorilerim, ${favCount} ürün` : 'Favorilerim'">
          <span class="hd__ico"><AtomsIcon name="heart" /><span v-if="ready && favCount" class="hd__count">{{ favCount }}</span></span><span class="hd__lbl">Favorilerim</span>
        </NuxtLink>
        <button type="button" class="hd__act" aria-haspopup="dialog" :aria-label="cartCount ? `Sepetim, ${cartCount} ürün` : 'Sepetim'" @click="emit('openCart')">
          <span class="hd__ico"><AtomsIcon name="cart" /><span v-if="ready && cartCount" class="hd__count">{{ cartCount }}</span></span><span class="hd__lbl">Sepetim</span>
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.hd { background: var(--c-surface); }
.hd__top { display: flex; justify-content: flex-end; gap: 20px; padding-top: 6px; padding-bottom: 2px; font-size: 11px; color: var(--c-text-2); }
.hd__top a:hover { color: var(--c-primary-text); }
.hd__main { display: flex; align-items: center; gap: 24px; padding-top: 10px; padding-bottom: 12px; }
.hd__burger { display: none; }
.hd__logo { flex: none; }
.hd__search { flex: 1; max-width: 620px; margin: 0 auto; }
.hd__wheel { color: var(--c-primary-text); font-weight: 600; }
.hd__theme { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; font: inherit; color: inherit; cursor: pointer; }
.hd__theme:hover { color: var(--c-primary-text); }
.hd__actions { display: flex; align-items: center; gap: 22px; flex: none; }
.hd__act { display: flex; align-items: center; gap: 6px; border: 0; background: none; font: inherit; font-size: 13px; color: var(--c-text); cursor: pointer; padding: 6px 0; }
.hd__act:hover { color: var(--c-primary-text); }
.hd__ico { position: relative; display: inline-flex; }
.hd__count { position: absolute; top: -7px; right: -9px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px; background: var(--c-primary); color: #fff; font-size: 11px; font-weight: 700; display: grid; place-items: center; }
.hd__user { position: relative; }
.hd__menu { display: none; position: absolute; top: 100%; right: -20px; z-index: 50; min-width: 220px; background: var(--c-surface); border: 1px solid var(--c-border); border-radius: var(--radius); box-shadow: var(--shadow); padding: 8px 0; }
.hd__user:hover .hd__menu, .hd__user:focus-within .hd__menu { display: flex; flex-direction: column; }
.hd__menu a, .hd__menu button { padding: 9px 16px; font-size: 13px; text-align: left; border: 0; background: none; font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 6px; }
.hd__menu a:hover, .hd__menu button:hover { background: var(--c-primary-soft); color: var(--c-primary-text); }
.hd__hello { margin: 0; padding: 6px 16px 10px; font-weight: 700; font-size: 13px; border-bottom: 1px solid var(--c-border); color: var(--c-primary-text); overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 1023px) {
  .hd__top { display: none; }
  .hd__main { flex-wrap: wrap; gap: 10px 12px; }
  .hd__burger { display: inline-grid; }
  .hd__logo { margin-right: auto; }
  .hd__search { order: 3; flex-basis: 100%; max-width: none; }
  .hd__lbl { display: none; }
  .hd__actions { gap: 14px; }
}
@media (max-width: 480px) { .hd__fav { display: none; } }
</style>
