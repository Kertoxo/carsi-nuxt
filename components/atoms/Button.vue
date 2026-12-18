<script setup lang="ts">
// Tek sorumlu düğme atomu. "to" verilirse NuxtLink olarak çizilir.
type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link' | 'danger'
const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: 'sm' | 'md' | 'lg'
    to?: string
    type?: 'button' | 'submit' | 'reset'
    block?: boolean
    loading?: boolean
    disabled?: boolean
    ariaLabel?: string
  }>(),
  { variant: 'primary', size: 'md', to: undefined, type: 'button', block: false, loading: false, disabled: false, ariaLabel: undefined }
)
const emit = defineEmits<{ click: [e: MouseEvent] }>()
const NuxtLinkCmp = resolveComponent('NuxtLink')
</script>

<template>
  <component
    :is="props.to ? NuxtLinkCmp : 'button'"
    :to="props.to"
    :type="props.to ? undefined : props.type"
    :disabled="props.to ? undefined : props.disabled || props.loading"
    :aria-label="props.ariaLabel"
    :aria-busy="props.loading || undefined"
    class="btn"
    :class="[`btn--${props.variant}`, `btn--${props.size}`, { 'btn--block': props.block }]"
    @click="emit('click', $event)"
  >
    <span v-if="props.loading" class="btn__spin" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid transparent; border-radius: var(--radius); font-weight: 600; cursor: pointer; transition: background .15s, color .15s, border-color .15s; white-space: nowrap; line-height: 1.2; }
.btn:disabled { opacity: .55; cursor: not-allowed; }
.btn--sm { padding: 6px 12px; font-size: 13px; }
.btn--md { padding: 10px 18px; font-size: 14px; }
.btn--lg { padding: 14px 24px; font-size: 16px; }
.btn--block { width: 100%; }
.btn--primary { background: var(--c-primary); color: #fff; }
.btn--primary:hover:not(:disabled) { background: var(--c-primary-dark); }
.btn--secondary { background: var(--c-primary-soft); color: var(--c-primary-text); }
.btn--secondary:hover:not(:disabled) { background: #fde6d4; }
.btn--outline { background: var(--c-surface); color: var(--c-primary-text); border-color: var(--c-primary); }
.btn--outline:hover:not(:disabled) { background: var(--c-primary-soft); }
.btn--ghost { background: transparent; color: var(--c-text); border-color: var(--c-border); }
.btn--ghost:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary-text); }
.btn--link { background: none; color: var(--c-primary-text); padding-left: 0; padding-right: 0; }
.btn--link:hover { text-decoration: underline; }
.btn--danger { background: var(--c-surface); color: var(--c-danger); border-color: var(--c-danger); }
.btn__spin { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
