import { describe, expect, it } from 'vitest'
import { cardNumber, cvc, email, expiry, maxLength, minLength, password, phoneTR, required, sameAs } from '../../utils/validators'

describe('temel kurallar', () => {
  it('required boşlukları da boş sayar', () => {
    expect(required('Ad')('  ')).toBe('Ad zorunludur')
    expect(required('Ad')('Mert')).toBe(true)
  })
  it('min / max uzunluk', () => {
    expect(minLength(3)('ab')).not.toBe(true)
    expect(maxLength(3)('abcd')).not.toBe(true)
    expect(maxLength(3)('abc')).toBe(true)
  })
  it('sameAs', () => {
    const rule = sameAs(() => 'gizli123', 'Şifreler')
    expect(rule('gizli123')).toBe(true)
    expect(rule('baska')).toBe('Şifreler eşleşmiyor')
  })
})

describe('e-posta, telefon, şifre', () => {
  it.each(['a@b.co', 'mert.ali@ogr.yalova.edu.tr'])('geçerli e-posta: %s', (v) => expect(email(v)).toBe(true))
  it.each(['a@b', 'ab.com', 'a @b.com'])('geçersiz e-posta: %s', (v) => expect(email(v)).not.toBe(true))
  it.each(['05321234567', '5321234567', '0532 123 45 67'])('geçerli cep: %s', (v) => expect(phoneTR(v)).toBe(true))
  it.each(['02121234567', '053212345'])('geçersiz cep: %s', (v) => expect(phoneTR(v)).not.toBe(true))
  it('şifre: 8+ karakter, harf ve rakam (Türkçe harf dahil)', () => {
    expect(password('kısa1')).not.toBe(true)
    expect(password('12345678')).not.toBe(true)
    expect(password('şifreğüç1')).toBe(true)
  })
})

describe('kart', () => {
  it('Luhn: test kartı geçerli, tek hane değişince geçersiz', () => {
    expect(cardNumber('4242 4242 4242 4242')).toBe(true)
    expect(cardNumber('4242 4242 4242 4241')).toBe('Kart numarası geçersiz')
    expect(cardNumber('4242')).toBe('Kart numarası 16 haneli olmalı')
  })
  it('son kullanma: geçmiş ay reddedilir, içinde bulunulan ay kabul edilir', () => {
    const now = new Date(2026, 11, 19) // 19 Aralık 2026
    expect(expiry(now)('12/26')).toBe(true)
    expect(expiry(now)('11/26')).toBe('Kartın son kullanma tarihi geçmiş')
    expect(expiry(now)('13/27')).toBe('Ay 01–12 arasında olmalı')
    expect(expiry(now)('1227')).toBe('AA/YY biçiminde girin')
  })
  it('cvc 3 hane', () => {
    expect(cvc('123')).toBe(true)
    expect(cvc('12a')).not.toBe(true)
  })
})
