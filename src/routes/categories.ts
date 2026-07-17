import { Router } from 'express'
import prisma from '../lib/prisma'

const router = Router()

/**
 * @openapi
 * /categories:
 *   get:
 *     tags: [Catalogue]
 *     summary: List all categories
 *     responses:
 *       200:
 *         description: Array of categories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Category' }
 */
router.get('/', async (_req, res) => {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  res.json({ success: true, message: 'Categories fetched', data: categories })
})

export default router
