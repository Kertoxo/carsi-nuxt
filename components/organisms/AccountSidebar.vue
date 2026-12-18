<script setup lang="ts">
import type { AuthUser } from '~/types/user'
import type { IconName } from '~/types/ui'
defineProps<{ user: AuthUser | null; active: string }>()
const emit = defineEmits<{ logout: [] }>()
const LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/hesabim/siparislerim', label: 'Siparişlerim', icon: 'package' },
  { to: '/hesabim/degerlendirmelerim', label: 'Değerlendirmelerim', icon: 'star' },
  { to: '/hesabim/favorilerim', label: 'Favorilerim', icon: 'heart' },
  { to: '/hesabim/kuponlarim', label: 'İndirim Kuponlarım', icon: 'tag' },
  { to: '/hesabim/adreslerim', label: 'Adres Bilgilerim', icon: 'map-pin' },
  { to: '/hesabim', label: 'Kullanıcı Bilgilerim', icon: 'user' }
]
</script>

<template>
  <aside class="as">
    <div class="as__user">
      <span class="as__avatar">{{ (user?.displayName || user?.email || '?').charAt(0).toLocaleUpperCase('tr') }}</span>
      <div><small>Hesabım</small><b>{{ user?.displayName || user?.email }}</b></div>
    </div>
    <nav aria-label="Hesap menüsü">
      <NuxtLink v-for="l in LINKS" :key="l.to" :to="l.to" class="as__link" :class="{ 'as__link--on': active === l.to || (l.to !== '/hesabim' && active.startsWith(l.to)) }">
        <AtomsIcon :name="l.icon" :size="18" />{{ l.label }}
      </NuxtLink>
      <button type="button" class="as__link as__out" @click="emit('logout')"><AtomsIcon name="logout" :size="18" />Çıkış Yap</button>
    </nav>
  </aside>
</template>

<style scoped>
.as { border: 1px solid var(--c-border); border-radius: var(--radius-lg); background: var(--c-surface); overflow: hidden; align-self: start; }
.as__user { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid var(--c-border); }
.as__user div { display: flex; flex-direction: column; min-width: 0; }
.as__user small { color: var(--c-muted); }
.as__user b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.as__avatar { width: 42px; height: 42px; border-radius: 50%; background: var(--c-primary-soft); color: var(--c-primary-text); display: grid; place-items: center; font-weight: 700; font-size: 18px; flex: none; }
.as nav { display: flex; flex-direction: column; padding: 8px 0; }
.as__link { display: flex; align-items: center; gap: 10px; padding: 11px 16px; font-size: 14px; border: 0; background: none; font-family: inherit; text-align: left; cursor: pointer; border-left: 3px solid transparent; }
.as__link:hover { color: var(--c-primary-text); }
.as__link--on { color: var(--c-primary-text); border-left-color: var(--c-primary); background: var(--c-primary-soft); font-weight: 600; }
.as__out { color: var(--c-text-2); }
@media (max-width: 860px) {
  .as nav { flex-direction: row; overflow-x: auto; padding: 0; }
  .as__link { border-left: 0; border-bottom: 3px solid transparent; white-space: nowrap; }
  .as__link--on { border-bottom-color: var(--c-primary); }
}
</style>
