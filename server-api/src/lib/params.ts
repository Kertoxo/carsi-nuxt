// Sorgu parametresi okuma yardımcıları (req.query değerleri string | string[] | undefined olabilir).
import type { Request } from 'express'
import type { ProductQuery, SortKey } from '../../../types/api'
import { HttpError } from './errors'
import { SORT_KEYS } from './catalog'

type Q = Request['query']

export function str(q: Q, key: string, max = 100): string | undefined {
  const v = q[key]
  const s = Array.isArray(v) ? v[0] : v
  if (typeof s !== 'string' || !s.trim()) return undefined
  return s.trim().slice(0, max)
}

export function strList(q: Q, key: string): string[] {
  const v = q[key]
  const arr = Array.isArray(v) ? v : v === undefined ? [] : [v]
  return arr.flatMap((x) => (typeof x === 'string' ? x.split(',') : [])).map((x) => x.trim()).filter(Boolean).slice(0, 30)
}

export function num(q: Q, key: string, opts: { min?: number; max?: number; int?: boolean } = {}): number | undefined {
  const s = str(q, key, 20)
  if (s === undefined) return undefined
  const n = Number(s)
  if (!Number.isFinite(n) || (opts.int && !Number.isInteger(n))) throw new HttpError('VALIDATION', `"${key}" sayı olmalı`, { [key]: s })
  if ((opts.min !== undefined && n < opts.min) || (opts.max !== undefined && n > opts.max)) {
    throw new HttpError('VALIDATION', `"${key}" ${opts.min ?? '-∞'}–${opts.max ?? '∞'} aralığında olmalı`, { [key]: s })
  }
  return n
}

export const bool = (q: Q, key: string): boolean => ['1', 'true', 'evet'].includes(str(q, key, 5) ?? '')

export function productQuery(q: Q): ProductQuery {
  const sort = str(q, 'sort')
  if (sort && !SORT_KEYS.includes(sort as SortKey)) {
    throw new HttpError('VALIDATION', `Geçersiz sıralama. Olası değerler: ${SORT_KEYS.join(', ')}`)
  }
  const ids = strList(q, 'ids').map(Number).filter((n) => Number.isInteger(n))
  return {
    q: str(q, 'q', 80),
    category: str(q, 'category'),
    sub: str(q, 'sub'),
    brand: strList(q, 'brand'),
    minPrice: num(q, 'minPrice', { min: 0 }),
    maxPrice: num(q, 'maxPrice', { min: 0 }),
    minRating: num(q, 'minRating', { min: 0, max: 5 }),
    freeShipping: bool(q, 'freeShipping'),
    inStock: bool(q, 'inStock'),
    campaign: str(q, 'campaign'),
    ids: ids.length ? ids : undefined,
    sort: sort as SortKey | undefined,
    page: num(q, 'page', { min: 1, int: true }),
    limit: num(q, 'limit', { min: 1, max: 60, int: true })
  }
}
