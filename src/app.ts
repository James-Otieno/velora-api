import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from './lib/swagger'

import authRouter       from './routes/auth'
import productsRouter   from './routes/products'
import ordersRouter     from './routes/orders'
import wishlistRouter   from './routes/wishlist'
import categoriesRouter from './routes/categories'
import brandsRouter     from './routes/brands'
import uploadsRouter   from './routes/uploads'

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ── Swagger UI ───────────────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: { persistAuthorization: true },
}))

// ── Health ───────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/auth',       authRouter)
app.use('/products',   productsRouter)
app.use('/orders',     ordersRouter)
app.use('/wishlist',   wishlistRouter)
app.use('/categories', categoriesRouter)
app.use('/brands',     brandsRouter)
app.use('/uploads',    uploadsRouter)

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error'
  console.error(err)
  res.status(500).json({ success: false, message })
})

export default app
