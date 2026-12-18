// Şans çarkı: ağırlıklı rastgele seçim ve "günde bir" kuralı için İstanbul saatine göre gün anahtarı.
import { randomInt } from 'node:crypto'
import type { WheelSlice } from '../../../types/catalog'

/** r ∈ [0, toplamAğırlık) → dilim indeksi. Testte r verilir; gerçekte kriptografik rastgele sayı. */
export function pickSlice(slices: WheelSlice[], r?: number): number {
  const total = slices.reduce((s, x) => s + x.weight, 0)
  let roll = r ?? randomInt(total)
  for (let i = 0; i < slices.length; i++) {
    roll -= slices[i]!.weight
    if (roll < 0) return i
  }
  return slices.length - 1
}

/** "2026-12-19" (Türkiye saati) — gün değişimi gece yarısı İstanbul'a göre */
export const dayKey = (d: Date): string => d.toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' })

/** Bir sonraki İstanbul gece yarısı (UTC+3, yaz saati yok) */
export function nextMidnight(d: Date): Date {
  const [y, m, day] = dayKey(d).split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, day + 1, -3, 0, 0))
}

/** Okunması kolay kupon kodu: CARK-7KQ2MX (karışabilecek 0/O, 1/I harfleri yok) */
export function couponCode(): string {
  const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  let s = ''
  for (let i = 0; i < 6; i++) s += A[randomInt(A.length)]
  return `CARK-${s}`
}
