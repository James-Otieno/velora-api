import { Router } from 'express'
import prisma from '../lib/prisma'
import { requireAuth, type AuthRequest } from '../middleware/auth'

const router = Router()
router.use(requireAuth)

const PRODUCT_INCLUDE = {
  category: { select: { name: true, slug: true } },
  brand:    { select: { name: true, slug: true } },
} as const

/**
 * @openapi
 * /wishlist:
 *   get:
 *     tags: [Wishlist]
 *     summary: Get current user's wishlist
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Array of wishlisted products (newest first)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Product' }
 */
router.get('/', async (req: AuthRequest, res) => {
  const rows = await prisma.wishlistItem.findMany({
    where:   { userId: req.userId },
    include: { product: { include: PRODUCT_INCLUDE } },
    orderBy: { addedAt: 'desc' },
  })
  res.json({ success: true, message: 'Wishlist fetched', data: rows.map((r) => r.product) })
})

/**
 * @openapi
 * /wishlist/{productId}:
 *   post:
 *     tags: [Wishlist]
 *     summary: Add a product to wishlist
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *         example: prod-1
 *     responses:
 *       201:
 *         description: Added (idempotent — safe to call even if already wishlisted)
 *       404:
 *         description: Product not found
 */
router.post('/:productId', async (req: AuthRequest, res) => {
  const { productId } = req.params as { productId: string }

  const exists = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!exists) {
    res.status(404).json({ success: false, message: 'Product not found' })
    return
  }

  await prisma.wishlistItem.upsert({
    where:  { userId_productId: { userId: req.userId!, productId } },
    update: {},
    create: { userId: req.userId!, productId },
  })

  res.status(201).json({ success: true, message: 'Added to wishlist' })
})

/**
 * @openapi
 * /wishlist/{productId}:
 *   delete:
 *     tags: [Wishlist]
 *     summary: Remove a product from wishlist
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *         example: prod-1
 *     responses:
 *       200:
 *         description: Removed (idempotent)
 */
router.delete('/:productId', async (req: AuthRequest, res) => {
  const { productId } = req.params as { productId: string }
  await prisma.wishlistItem.deleteMany({
    where: { userId: req.userId, productId },
  })
  res.json({ success: true, message: 'Removed from wishlist' })
})

export default router
