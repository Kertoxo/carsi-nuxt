<script setup lang="ts">
// Tüm kampanyalar (SSR): aktif, yaklaşan ve sona eren
const { campaigns } = useProducts()
const { data, error, refresh } = await campaigns()
const groups = computed(() => [
  { title: 'Devam Eden Kampanyalar', list: (data.value ?? []).filter((c) => c.status === 'aktif') },
  { title: 'Yakında', list: (data.value ?? []).filter((c) => c.status === 'planli') }
])
useSeoMeta({ title: 'Kampanyalar', description: 'Çarşı\'daki tüm indirim kampanyaları ve fırsatlar.', ogTitle: 'Kampanyalar | Çarşı' })
</script>

<template>
  <div class="container camps">
    <MoleculesBreadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kampanyalar' }]" />
    <h1>Kampanyalar</h1>
    <MoleculesEmptyState v-if="error" icon="alert" title="Kampanyalar yüklenemedi"><AtomsButton @click="refresh()">Tekrar dene</AtomsButton></MoleculesEmptyState>
    <template v-else>
      <section v-for="g in groups" :key="g.title" class="camps__group">
        <h2>{{ g.title }}</h2>
        <p v-if="!g.list.length" class="camps__none">Şu an bu grupta kampanya yok.</p>
        <div class="camps__grid">
          <NuxtLink v-for="c in g.list" :key="c.id" :to="`/kampanya/${c.slug}`" class="camps__card" :style="{ background: `linear-gradient(120deg, ${c.colors.from}, ${c.colors.to})` }">
            <AtomsBadge tone="gray">{{ c.badge }}</AtomsBadge>
            <h3>{{ c.title }}</h3>
            <p>{{ c.subtitle }}</p>
            <MoleculesCountdown v-if="c.status === 'aktif'" :until="c.end" />
            <span v-else class="camps__soon">{{ formatDate(c.start) }} başlıyor</span>
          </NuxtLink>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.camps h1 { font-size: 24px; margin: 0 0 8px; }
.camps__group h2 { font-size: 18px; margin: 20px 0 12px; }
.camps__none { color: var(--c-text-2); }
.camps__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.camps__card { display: flex; flex-direction: column; gap: 6px; padding: 22px; border-radius: var(--radius-lg); color: #fff; min-height: 170px; align-items: flex-start; }
.camps__card h3 { margin: 6px 0 0; font-size: 22px; }
.camps__card p { margin: 0 0 auto; opacity: .9; }
.camps__soon { font-weight: 600; font-size: 13px; }
@media (max-width: 860px) { .camps__grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .camps__grid { grid-template-columns: 1fr; } }
</style>
