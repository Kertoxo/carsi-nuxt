// Form doğrulama kuralları (useFormValidation ile kullanılır). Her kural geçerse true, değilse hata mesajı döner.
import type { ValidationRule } from '~/types/ui'

export const required = (label = 'Bu alan'): ValidationRule => (v) => (v.trim() ? true : `${label} zorunludur`)
export const minLength = (n: number, label = 'Bu alan'): ValidationRule => (v) => (v.trim().length >= n ? true : `${label} en az ${n} karakter olmalı`)
export const maxLength = (n: number, label = 'Bu alan'): ValidationRule => (v) => (v.trim().length <= n ? true : `${label} en fazla ${n} karakter olabilir`)
export const email: ValidationRule = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? true : 'Geçerli bir e-posta adresi girin')
export const password: ValidationRule = (v) =>
  v.length >= 8 && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v) && /\d/.test(v) ? true : 'Şifre en az 8 karakter olmalı, harf ve rakam içermeli'
export const phoneTR: ValidationRule = (v) => (/^0?5\d{9}$/.test(v.replace(/\D/g, '')) ? true : 'Geçerli bir cep telefonu girin (5xx xxx xx xx)')
export const sameAs = (other: () => string, label: string): ValidationRule => (v) => (v === other() ? true : `${label} eşleşmiyor`)

/** Luhn algoritması — kart numarası doğrulaması */
export const cardNumber: ValidationRule = (v) => {
  const d = v.replace(/\D/g, '')
  if (d.length !== 16) return 'Kart numarası 16 haneli olmalı'
  let sum = 0
  for (let i = 0; i < 16; i++) {
    let n = Number(d[15 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0 ? true : 'Kart numarası geçersiz'
}

export const expiry = (now = new Date()): ValidationRule => (v) => {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim())
  if (!m) return 'AA/YY biçiminde girin'
  const month = Number(m[1])
  const year = 2000 + Number(m[2])
  if (month < 1 || month > 12) return 'Ay 01–12 arasında olmalı'
  const end = new Date(year, month, 1)
  return end > now ? true : 'Kartın son kullanma tarihi geçmiş'
}

export const cvc: ValidationRule = (v) => (/^\d{3}$/.test(v.trim()) ? true : 'CVC 3 haneli olmalı')
