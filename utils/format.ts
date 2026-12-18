// Saf biçimlendirme yardımcıları (Nuxt utils/ klasöründen otomatik içe aktarılır)

const trMoney = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1299.9 -> "1.299,90 TL" */
export function formatPrice(n: number): string {
  return `${trMoney.format(n)} TL`
}

/** İndirim yüzdesi (eski fiyat yoksa 0) */
export function discountPercent(price: number, oldPrice: number | null | undefined): number {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round((1 - price / oldPrice) * 100)
}

/** 15300 -> "15,3B" (takipçi, değerlendirme sayısı) */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}M`
  if (n >= 1000) return `${(n / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}B`
  return String(n)
}

/** ISO tarih -> "19 Aralık 2026" */
export function formatDate(iso: string, withTime = false): string {
  const d = new Date(iso)
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) })
}

/** Kart numarasını 4'lü gruplar: "4242424242424242" -> "4242 4242 4242 4242" */
export function groupCardNumber(v: string): string {
  return v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Sepet satırı anahtarı: aynı ürün + aynı varyant tek satırdır */
export function cartKey(productId: number, variant: Record<string, string>): string {
  const v = Object.keys(variant).sort().map((k) => `${k}=${variant[k]}`).join('|')
  return `${productId}${v ? `|${v}` : ''}`
}

/** Ürün URL'si: Trendyol gibi "/urun/{slug}-p-{id}" */
export function productPath(p: { id: number; slug: string }): string {
  return `/urun/${p.slug}-p-${p.id}`
}

/** "/urun/akilli-telefon-x12-p-12" -> 12 */
export function idFromProductParam(param: string): number | null {
  const m = /-p-(\d+)$/.exec(param) ?? /^(\d+)$/.exec(param)
  return m ? Number(m[1]) : null
}
