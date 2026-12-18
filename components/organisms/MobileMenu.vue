<script setup lang="ts">
import type { Category } from '~/types/catalog'
import type { AuthUser } from '~/types/user'
defineProps<{ open: boolean; categories: Category[]; user: AuthUser | null }>()
const emit = defineEmits<{ close: []; login: []; logout: [] }>()
const expanded = ref<string | null>(null)
</script>

<template>
  <MoleculesDrawer :open="open" title="Menü" side="left" width="340px" @close="emit('close')">
    <div class="mm__user">
      <template v-if="user">
        <p>Merhaba, <b>{{ user.displayName || user.email }}</b></p>
        <NuxtLink to="/hesabim" @click="emit('close')">Hesabım</NuxtLink>
        <NuxtLink to="/hesabim/siparislerim" @click="emit('close')">Siparişlerim</NuxtLink>
        <NuxtLink to="/hesabim/favorilerim" @click="emit('close')">Favorilerim</NuxtLink>
      </template>
      <AtomsButton v-else block @click="emit('login')">Giriş Yap / Üye Ol</AtomsButton>
    </div>
    <nav aria-label="Kategoriler">
      <ul class="mm__list">
        <li v-for="c in categories" :key="c.id">
          <div class="mm__row">
            <NuxtLink :to="`/kategori/${c.slug}`" @click="emit('close')">{{ c.name }}</NuxtLink>
            <AtomsIconButton :label="`${c.name} alt kategorileri`" @click="expanded = expanded === c.id ? null : c.id">
              <AtomsIcon name="chevron-down" :size="16" :style="{ transform: expanded === c.id ? 'rotate(180deg)' : '' }" />
            </AtomsIconButton>
          </div>
          <ul v-if="expanded === c.id" class="mm__subs">
            <li v-for="s in c.subcategories" :key="s.slug"><NuxtLink :to="`/kategori/${c.slug}?sub=${s.slug}`" @click="emit('close')">{{ s.name }}</NuxtLink></li>
          </ul>
        </li>
      </ul>
    </nav>
    <div class="mm__links">
      <NuxtLink to="/kampanyalar" @click="emit('close')">Kampanyalar</NuxtLink>
      <NuxtLink to="/yardim" @click="emit('close')">Yardım &amp; Destek</NuxtLink>
      <button v-if="user" type="button" @click="emit('logout')">Çıkış Yap</button>
    </div>
  </MoleculesDrawer>
</template>

<style scoped>
.mm__user { display: flex; flex-direction: column; gap: 8px; padding-bottom: 14px; border-bottom: 1px solid var(--c-border); margin-bottom: 8px; }
.mm__user p { margin: 0; }
.mm__user a { color: var(--c-primary-text); font-weight: 600; }
.mm__list { list-style: none; margin: 0; padding: 0; }
.mm__row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--c-border); }
.mm__row a { padding: 12px 0; font-weight: 600; flex: 1; }
.mm__subs { list-style: none; padding: 6px 0 6px 14px; margin: 0; display: flex; flex-direction: column; gap: 10px; font-size: 14px; color: var(--c-text-2); }
.mm__links { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; }
.mm__links button { border: 0; background: none; font: inherit; text-align: left; padding: 0; color: var(--c-danger); cursor: pointer; }
</style>
