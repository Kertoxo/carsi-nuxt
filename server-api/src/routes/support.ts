// İletişim formu: mesajlar RAM'de tutulur (eğitim projesi; gerçekte e-posta/CRM'e iletilir)
import { Router } from 'express'
import type { ApiResponse } from '../../../types/api'
import { HttpError } from '../lib/errors'

export const support = Router()

interface ContactMessage { ticket: string; name: string; email: string; subject: string; orderNo: string; message: string; at: string }
const inbox: ContactMessage[] = []
const SUBJECTS = new Set(['Sipariş', 'Kargo ve teslimat', 'İade ve değişim', 'Ödeme', 'Üyelik', 'Diğer'])
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// 23. POST /api/contact — iletişim formu (sunucu da doğrular; istemci doğrulamasına güvenilmez)
support.post('/contact', (req, res) => {
  const b = (req.body ?? {}) as Record<string, unknown>
  const msg = { name: str(b.name, 60), email: str(b.email, 120), subject: str(b.subject, 40), orderNo: str(b.orderNo, 20), message: str(b.message, 1000) }
  if (!msg.name) throw new HttpError('VALIDATION', 'Ad soyad zorunludur')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.email)) throw new HttpError('VALIDATION', 'Geçerli bir e-posta adresi girin')
  if (!SUBJECTS.has(msg.subject)) throw new HttpError('VALIDATION', 'Geçerli bir konu seçin')
  if (msg.message.length < 20) throw new HttpError('VALIDATION', 'Mesaj en az 20 karakter olmalı')
  if (inbox.length > 1000) inbox.shift()
  const ticket = `TLP${Date.now().toString().slice(-7)}`
  inbox.push({ ticket, ...msg, at: new Date().toISOString() })
  const out: ApiResponse<{ ticket: string }> = { data: { ticket } }
  res.status(201).json(out)
})
