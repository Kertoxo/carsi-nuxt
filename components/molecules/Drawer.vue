<script setup lang="ts">
// Çekmece kabuğu (mini sepet, mobil menü, mobil filtre). side: sağdan / soldan
const props = withDefaults(defineProps<{ open: boolean; title: string; side?: 'left' | 'right'; width?: string }>(), { side: 'right', width: '400px' })
const emit = defineEmits<{ close: [] }>()
const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') emit('close') }
watch(() => props.open, (o) => {
  if (!import.meta.client) return
  document.body.style.overflow = o ? 'hidden' : ''
  if (o) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => { if (import.meta.client) { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey) } })
</script>

<template>
  <Teleport to="#teleports">
    <Transition :name="`drw-${side}`">
      <div v-if="open" class="drw" @mousedown.self="emit('close')">
        <aside class="drw__panel" :class="`drw__panel--${side}`" role="dialog" aria-modal="true" :aria-label="title" :style="{ maxWidth: width }">
          <header class="drw__head">
            <h2 class="drw__title">{{ title }}</h2>
            <AtomsIconButton label="Kapat" @click="emit('close')"><AtomsIcon name="close" /></AtomsIconButton>
          </header>
          <div class="drw__body"><slot /></div>
          <footer v-if="$slots.footer" class="drw__foot"><slot name="footer" /></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drw { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.45); }
.drw__panel { position: absolute; top: 0; bottom: 0; width: 100%; background: var(--c-surface); display: flex; flex-direction: column; box-shadow: 0 0 40px rgba(0,0,0,.2); }
.drw__panel--right { right: 0; }
.drw__panel--left { left: 0; }
.drw__head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--c-border); }
.drw__title { font-size: 17px; margin: 0; }
.drw__body { flex: 1; overflow-y: auto; padding: 16px; }
.drw__foot { border-top: 1px solid var(--c-border); padding: 14px 16px; }
.drw-right-enter-active, .drw-right-leave-active, .drw-left-enter-active, .drw-left-leave-active { transition: opacity .25s; }
.drw-right-enter-active .drw__panel, .drw-right-leave-active .drw__panel, .drw-left-enter-active .drw__panel, .drw-left-leave-active .drw__panel { transition: transform .25s ease; }
.drw-right-enter-from, .drw-right-leave-to, .drw-left-enter-from, .drw-left-leave-to { opacity: 0; }
.drw-right-enter-from .drw__panel, .drw-right-leave-to .drw__panel { transform: translateX(100%); }
.drw-left-enter-from .drw__panel, .drw-left-leave-to .drw__panel { transform: translateX(-100%); }
</style>
