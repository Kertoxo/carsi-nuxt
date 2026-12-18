// Açık / koyu tema. Tercih çerezde tutulur; böylece sunucu da doğru temayla render eder (hydration farkı ve
// beyaz yanıp sönme olmaz). Çerez yoksa ilk ziyarette işletim sistemi tercihine bakılır.
export type Theme = 'light' | 'dark'

export function useTheme() {
  const cookie = useCookie<Theme | null>('carsi-tema', { default: () => null, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const theme = computed<Theme>(() => cookie.value ?? 'light')
  function toggle(): void { cookie.value = theme.value === 'dark' ? 'light' : 'dark' }
  function detectSystem(): void {
    if (cookie.value === null && import.meta.client && window.matchMedia?.('(prefers-color-scheme: dark)').matches) cookie.value = 'dark'
  }
  return { theme, isDark: computed(() => theme.value === 'dark'), toggle, detectSystem }
}
