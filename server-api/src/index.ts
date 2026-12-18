// Çarşı katalog API'si — Express + yerel JSON. Çalıştırma: npm run api  (varsayılan port 3001)
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { firebaseConfigured } from './firebase'
import { errorHandler, notFound } from './lib/errors'
import { catalog } from './routes/catalog'
import { orders } from './routes/orders'
import { reviews } from './routes/reviews'
import { support } from './routes/support'
import { wheel } from './routes/wheel'

export function createApp(): express.Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000,http://127.0.0.1:3000').split(','), credentials: false }))
  app.use(express.json({ limit: '100kb' }))
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    next()
  })

  app.get('/api/health', (_req, res) => {
    res.json({ data: { ok: true, firebase: firebaseConfigured() } })
  })
  app.use('/api', catalog)
  app.use('/api', orders)
  app.use('/api', reviews)
  app.use('/api', support)
  app.use('/api', wheel)
  app.use((_req, _res, next) => next(notFound('Uç')))
  app.use(errorHandler)
  return app
}

// Testlerde createApp() içe aktarılır; doğrudan çalıştırılınca dinlemeye başlar
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop() ?? '')) {
  const port = Number(process.env.API_PORT ?? 3001)
  createApp().listen(port, () => {
    console.log(`[api] http://localhost:${port}/api  (firebase: ${firebaseConfigured() ? 'açık' : 'kapalı — sipariş uçları 503 döner'})`)
  })
}
