<script setup lang="ts">
// Modal kabuğu: arka plan, kapatma (Esc / dışarı tıklama), odak yönetimi, sayfa kaydırma kilidi.
const props = withDefaults(defineProps<{ open: boolean; title: string; width?: string }>(), { width: '480px' })
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
let lastFocus: HTMLElement | null = null
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') emit('close')
  if (e.key === 'Tab' && panel.value) {
    const f = panel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')
    const first = f[0]
    const last = f[f.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }
}
watch(() => props.open, async (o) => {
  if (!import.meta.client) return
  if (o) {
    lastFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    await nextTick()
    panel.value?.querySelector<HTMLElement>('input, button:not(.dlg__x)')?.focus()
  } else {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onKey)
    lastFocus?.focus()
  }
}, { immediate: true })
onBeforeUnmount(() => { if (import.meta.client) { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey) } })
</script>

<template>
  <Teleport to="#teleports">
    <Transition name="dlg">
      <div v-if="open" class="dlg" @mousedown.self="emit('close')">
        <div ref="panel" class="dlg__panel" role="dialog" aria-modal="true" :aria-label="title" :style="{ maxWidth: width }">
          <header class="dlg__head">
            <h2 class="dlg__title">{{ title }}</h2>
            <AtomsIconButton label="Kapat" class="dlg__x" @click="emit('close')"><AtomsIcon name="close" /></AtomsIconButton>
          </header>
          <div class="dlg__body"><slot /></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dlg { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.5); display: grid; place-items: center; padding: 16px; }
.dlg__panel { width: 100%; max-height: calc(100vh - 32px); overflow: auto; background: var(--c-surface); border-radius: var(--radius-lg); box-shadow: 0 20px 60px rgba(0,0,0,.25); }
.dlg__head { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--c-border); position: sticky; top: 0; background: var(--c-surface); z-index: 1; }
.dlg__title { font-size: 17px; margin: 0; }
.dlg__body { padding: 18px; }
.dlg-enter-active, .dlg-leave-active { transition: opacity .2s; }
.dlg-enter-from, .dlg-leave-to { opacity: 0; }
</style>
