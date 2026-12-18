// Arama: Türkçe karakter katlama, kelime başı / kelime ortası eşleşme ve "bunu mu demek istediniz".
import type { ProductRecord } from '../../../types/catalog'

const FOLD: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

/** "Kulaklık" / "kulaklik" / "KULAKLIK" aynı sayılsın */
export function fold(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (ch) => FOLD[ch] ?? ch)
    .replace(/\s+/g, ' ')
    .trim()
}

export const tokens = (q: string): string[] => fold(q).split(/[^a-z0-9%.]+/).filter(Boolean)

/** Kelime ortası eşleşme için en az bu kadar harf: "ku" -> "Döküm" gürültü, "bank" -> "Powerbank" faydalı */
export const MID_MIN = 3

export interface SearchContext {
  brandName: (id: string) => string
  categoryName: (id: string) => string
}

interface MatchOptions {
  strict?: boolean
  prefixOnly?: boolean
}

function wordsOf(texts: string[]): Set<string> {
  return new Set(tokens(texts.join(' ')))
}

function productWords(p: ProductRecord, ctx: SearchContext, strict: boolean): Set<string> {
  const base = [p.name, ctx.brandName(p.brandId), ctx.categoryName(p.categoryId), p.subcategory, ...p.tags]
  if (strict) return wordsOf(base)
  return wordsOf([...base, p.description, ...p.variants.flatMap((v) => [v.name, ...v.options])])
}

const hit = (x: string, w: string, prefixOnly: boolean): boolean =>
  x.startsWith(w) || (!prefixOnly && w.length >= MID_MIN && x.includes(w))

/** Aranan her kelime ürünün bir kelimesinde geçmeli ("siyah tişört" -> rengi siyah olan tişört) */
export function matchesQuery(p: ProductRecord, q: string, ctx: SearchContext, opts: MatchOptions = {}): boolean {
  const words = tokens(q)
  if (!words.length) return true
  const set = [...productWords(p, ctx, opts.strict ?? false)]
  return words.every((w) => set.some((x) => hit(x, w, opts.prefixOnly ?? false)))
}

/** Öneri sıralaması için puan */
export function relevance(p: ProductRecord, q: string, ctx: SearchContext): number {
  const name = fold(p.name)
  const brand = fold(ctx.brandName(p.brandId))
  const full = fold(q)
  const first = tokens(q)[0] ?? ''
  let s = 0
  if (matchesQuery(p, q, ctx, { strict: true, prefixOnly: true })) s += 200
  else if (matchesQuery(p, q, ctx, { strict: true })) s += 100
  if (name.startsWith(full)) s += 100
  else if (name.split(' ').some((w) => w.startsWith(first))) s += 60
  if (brand.startsWith(full)) s += 50
  return s + Math.min(p.rating * Math.log10(p.reviewCount + 10), 20)
}

/** Damerau–Levenshtein (sınırlı) */
function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  const at = (i: number, j: number): number => d[i]?.[j] ?? 99
  for (let j = 1; j <= b.length; j++) d[0]![j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, at(i - 2, j - 2) + 1)
      d[i]![j] = v
    }
  }
  return at(a.length, b.length)
}

/** Hiç sonuç yoksa yazım hatasını düzeltir: "kahev" -> "kahve". Düzeltme de sonuç vermiyorsa null. */
export function correctQuery(q: string, products: ProductRecord[], ctx: SearchContext, vocabTexts: string[]): string | null {
  const words = tokens(q)
  if (!words.length) return null
  const vocab = new Map<string, string>()
  for (const text of vocabTexts) {
    for (const w of text.split(/[\s,.()/&+'-]+/)) {
      if (w.length >= 3 && !/\d/.test(w)) {
        const k = fold(w)
        if (!vocab.has(k)) vocab.set(k, w.toLocaleLowerCase('tr'))
      }
    }
  }
  let changed = false
  const fixed = words.map((w) => {
    if (vocab.has(w) || w.length < 3) return vocab.get(w) ?? w
    const limit = w.length <= 4 ? 1 : 2
    let best: string | null = null
    let bestD = limit + 1
    for (const [k, original] of vocab) {
      const dd = distance(w, k)
      if (dd < bestD) {
        bestD = dd
        best = original
      }
    }
    if (best) {
      changed = true
      return best
    }
    return w
  })
  if (!changed) return null
  const suggestion = fixed.join(' ')
  return products.some((p) => matchesQuery(p, suggestion, ctx)) ? suggestion : null
}

export const POPULAR_SEARCHES = ['kulaklık', 'mont', 'kahve', 'baklava', 'akıllı saat', 'puzzle', 'parfüm', 'sneaker']
