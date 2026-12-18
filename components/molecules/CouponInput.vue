<script setup lang="ts">
const props = withDefaults(defineProps<{ applied?: string | null; error?: string | null; loading?: boolean }>(), { applied: null, error: null, loading: false })
const emit = defineEmits<{ apply: [code: string]; remove: [] }>()
const code = ref('')
const open = ref(false)
watch(() => props.applied, (v) => { if (v) code.value = '' })
</script>

<template>
  <div class="ci">
    <div v-if="applied" class="ci__applied">
      <AtomsIcon name="tag" :size="16" />
      <span><b>{{ applied }}</b> uygulandı</span>
      <AtomsButton variant="link" size="sm" @click="emit('remove')">Kaldır</AtomsButton>
    </div>
    <template v-else>
      <button type="button" class="ci__toggle" :aria-expanded="open" @click="open = !open">
        <AtomsIcon name="tag" :size="16" /> İndirim kodu gir <AtomsIcon name="chevron-down" :size="14" />
      </button>
      <form v-if="open" class="ci__form" @submit.prevent="code.trim() && emit('apply', code.trim())">
        <AtomsInput v-model="code" placeholder="Kupon kodu" aria-label="Kupon kodu" :invalid="!!error" :maxlength="30" />
        <AtomsButton type="submit" variant="outline" :loading="loading">Uygula</AtomsButton>
      </form>
      <p v-if="error" class="ci__err" role="alert">{{ error }}</p>
    </template>
  </div>
</template>

<style scoped>
.ci__toggle { display: flex; align-items: center; gap: 6px; border: 0; background: none; color: var(--c-primary-text); font: inherit; font-weight: 600; cursor: pointer; padding: 4px 0; }
.ci__form { display: flex; gap: 8px; margin-top: 8px; }
.ci__form :deep(.input) { height: 40px; }
.ci__err { color: var(--c-danger); font-size: 12px; margin: 6px 0 0; }
.ci__applied { display: flex; align-items: center; gap: 8px; color: var(--c-success-text); font-size: 14px; }
</style>
