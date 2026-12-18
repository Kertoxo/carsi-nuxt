// Express API için tipli $fetch. Sayfalarda veri çekmek için useProducts içindeki useFetch sarmalayıcılarını kullan.
import type { ApiError, ApiResponse } from '~/types/api'

export function useApi() {
  const base = useRuntimeConfig().public.apiBase
  /** GET/POST isteği; yanıt zarfından data'yı çıkarır */
  async function request<T>(path: string, opts: { method?: 'GET' | 'POST'; body?: unknown; query?: Record<string, unknown>; token?: string } = {}): Promise<T> {
    const res = await $fetch<ApiResponse<T>>(path, {
      baseURL: base,
      method: opts.method ?? 'GET',
      body: opts.body as Record<string, unknown> | undefined,
      query: opts.query,
      headers: opts.token ? { Authorization: `Bearer ${opts.token}` } : undefined
    })
    return res.data
  }
  return { base, request }
}

/** $fetch hatasından API hata mesajını çıkarır */
export function apiErrorMessage(e: unknown, fallback = 'Bir hata oluştu, lütfen tekrar deneyin'): string {
  const data = (e as { data?: Partial<ApiError> } | null)?.data
  return data?.error?.message ?? fallback
}

export function apiErrorCode(e: unknown): string | undefined {
  return (e as { data?: Partial<ApiError> } | null)?.data?.error?.code
}
