import { Router } from 'express'
import prisma from '../lib/prisma'

const router = Router()

/**
 * @openapi
 * /brands:
 *   get:
 *     tags: [Catalogue]
 *     summary: List all brands
 *     responses:
 *       200:
 *         description: Array of brands
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Brand' }
 */
router.get('/', async (_req, res) => {
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } })
  res.json({ success: true, message: 'Brands fetched', data: brands })
})

/**
 * @openapi
 * /brands/{slug}:
 *   get:
 *     tags: [Catalogue]
 *     summary: Get a brand with its products
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *         example: thorne-research
 *     responses:
 *       200:
 *         description: Brand detail including products
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - { $ref: '#/components/schemas/Brand' }
 *                 - type: object
 *                   properties:
 *                     products:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/Product' }
 *       404:
 *         description: Brand not found
 */
router.get('/:slug', async (req, res) => {
  const brand = await prisma.brand.findUnique({
    where:   { slug: req.params.slug },
    include: {
      products: {
        include: { category: { select: { name: true, slug: true } } },
        orderBy: { rating: 'desc' },
      },
    },
  })

  if (!brand) {
    res.status(404).json({ success: false, message: 'Brand not found' })
    return
  }

  res.json({ success: true, message: 'Brand fetched', data: brand })
})

export default router
