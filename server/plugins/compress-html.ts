// Nuxt'un kendi render sunucusu (Nitro) için eklenti — API değildir (API: server-api/ Express).
// SSR ile üretilen HTML'i tarayıcı destekliyorsa brotli/gzip ile sıkıştırır (~300 KB → ~35 KB).
// Statik dosyalar zaten derlemede sıkıştırılıyor (nitro.compressPublicAssets).
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:response', (response, { event }) => {
    if (typeof response.body !== 'string' || response.body.length < 1024) return
    // Hata sayfası Nuxt'un iç isteğiyle (/__nuxt_error) üretilir ve metin olarak okunur: sıkıştırılmamalı
    if (event.path.startsWith('/__nuxt_error')) return
    const accept = getRequestHeader(event, 'accept-encoding') ?? ''
    const headers = (response.headers ??= {})
    if (/\bbr\b/.test(accept)) {
      response.body = brotliCompressSync(response.body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) as unknown as string
      headers['content-encoding'] = 'br'
    } else if (/\bgzip\b/.test(accept)) {
      response.body = gzipSync(response.body, { level: 6 }) as unknown as string
      headers['content-encoding'] = 'gzip'
    } else return
    headers.vary = 'Accept-Encoding'
  })
})
