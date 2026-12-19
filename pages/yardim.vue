<script setup lang="ts">
// Yardım / SSS (SSG): gruplu akordeon + sayfa içi arama
definePageMeta({ layout: 'static' })
const { faq } = useProducts()
const { data, error, refresh } = await faq()
const q = ref('')
const open = ref<string | null>(null)
const groups = computed(() => {
  const term = q.value.trim().toLocaleLowerCase('tr-TR')
  const map = new Map<string, { q: string; a: string }[]>()
  for (const f of data.value ?? []) {
    if (term && !`${f.q} ${f.a}`.toLocaleLowerCase('tr-TR').includes(term)) continue
    map.set(f.group, [...(map.get(f.group) ?? []), { q: f.q, a: f.a }])
  }
  return [...map.entries()]
})
useSeoMeta({ title: 'Sıkça Sorulan Sorular', description: 'Sipariş, kargo, iade ve ödeme hakkında sıkça sorulan sorular.', ogTitle: 'Yardım | Çarşı' })
// SSS yapılandırılmış verisi
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (data.value ?? []).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) }] })
</script>

<template>
  <div class="faq">
    <h1>Sıkça Sorulan Sorular</h1>
    <label class="faq__search"><span class="sr-only">Sorularda ara</span><AtomsInput v-model="q" type="search" placeholder="Sorunu yaz: kargo, iade, kupon…" /></label>
    <MoleculesEmptyState v-if="error" icon="alert" title="Sorular yüklenemedi" text="Bağlantını kontrol edip tekrar dene.">
      <AtomsButton @click="refresh()">Tekrar dene</AtomsButton>
    </MoleculesEmptyState>
    <p v-else-if="!groups.length" class="faq__none">Aramana uygun soru bulunamadı. <NuxtLink to="/iletisim">Bize yaz</NuxtLink>.</p>
    <section v-for="[g, items] in groups" :key="g">
      <h2>{{ g }}</h2>
      <MoleculesAccordionItem v-for="it in items" :key="it.q" :title="it.q" :open="open === it.q" @toggle="open = open === it.q ? null : it.q">{{ it.a }}</MoleculesAccordionItem>
    </section>
  </div>
</template>

<style scoped>
.faq h1 { margin: 0 0 14px; font-size: 26px; }
.faq h2 { font-size: 16px; margin: 20px 0 6px; color: var(--c-primary-text); }
.faq__search { display: block; max-width: 420px; }
.faq__none a { color: var(--c-primary-text); }
</style>
