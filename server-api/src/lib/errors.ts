// Tutarlı hata yanıtları: her hata { error: { code, message } } biçiminde döner.
import type { NextFunction, Request, Response } from 'express'
import type { ApiError, ApiErrorCode } from '../../../types/api'

const STATUS: Record<ApiErrorCode, number> = {
  NOT_FOUND: 404,
  VALIDATION: 400,
  UNAUTHORIZED: 401,
  OUT_OF_STOCK: 409,
  PRICE_CHANGED: 409,
  COUPON_INVALID: 422,
  RATE_LIMIT: 429,
  CONFIG: 503,
  INTERNAL: 500
}

export class HttpError extends Error {
  constructor(
    public code: ApiErrorCode,
    message: string,
    public details?: Record<string, string>
  ) {
    super(message)
  }
}

export const notFound = (what: string): HttpError => new HttpError('NOT_FOUND', `${what} bulunamadı`)

export function errorHandler(err: unknown, _req: Request, res: Response<ApiError>, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(STATUS[err.code]).json({ error: { code: err.code, message: err.message, details: err.details } })
    return
  }
  // body-parser hataları (bozuk JSON, çok büyük gövde)
  if (err instanceof SyntaxError || (typeof err === 'object' && err !== null && 'type' in err)) {
    res.status(400).json({ error: { code: 'VALIDATION', message: 'İstek gövdesi okunamadı' } })
    return
  }
  console.error('[api] beklenmeyen hata:', err)
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Sunucu hatası' } })
}
