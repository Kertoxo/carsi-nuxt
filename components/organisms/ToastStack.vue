<script setup lang="ts">
import type { Toast } from '~/types/ui'
defineProps<{ toasts: Toast[] }>()
const emit = defineEmits<{ close: [id: number] }>()
</script>

<template>
  <Teleport to="#teleports">
    <div class="tst" aria-live="polite">
      <TransitionGroup name="tst">
        <MoleculesToastItem v-for="t in toasts" :key="t.id" :toast="t" @close="emit('close', t.id)" />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.tst { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 2000; display: flex; flex-direction: column; gap: 8px; align-items: center; pointer-events: none; }
.tst > * { pointer-events: auto; }
.tst-enter-active, .tst-leave-active { transition: all .25s; }
.tst-enter-from, .tst-leave-to { opacity: 0; transform: translateY(12px); }
</style>
