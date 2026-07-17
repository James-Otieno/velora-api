import { Router } from 'express'
import { Prisma } from '@prisma/client'
import prisma from '../lib/prisma'

const router = Router()

const ORDER_MAP: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  price_asc:  { price: 'asc'      },
  price_desc: { price: 'desc'     },
  rating:     { rating: 'desc'    },
  newest:     { createdAt: 'desc' },
}

const PRODUCT_INCLUDE = {
  category: { select: { name: true, slug: true } },
  brand:    { select: { name: true, slug: true } },
} satisfies Prisma.ProductInclude

/**
 * @openapi
 * /products:
 *   get:
 *     tags: [Products]
 *     summary: List products
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Search term (searches name and description)
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Filter by category slug (e.g. protein-fitness)
 *       - in: query
 *         name: brand
 *         schema: { type: string }
 *         description: Filter by brand slug (e.g. thorne-research)
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [newest, price_asc, price_desc, rating] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 12, maximum: 50 }
 *     responses:
 *       200:
 *         description: Paginated product list
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ProductList' }
 */
router.get('/', async (req, res) => {
  const { q, category, brand, sort = 'newest', page = '1', limit = '12' } = req.query as Record<string, string>

  const pageNum  = Math.max(1, parseInt(page)  || 1)
  const limitNum = Math.min(50, parseInt(limit) || 12)
  const skip     = (pageNum - 1) * limitNum

  const where: Prisma.ProductWhereInput = {
    ...(q && {
      OR: [
        { name:        { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ],
    }),
    ...(category && { category: { slug: category } }),
    ...(brand    && { brand:    { slug: brand    } }),
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy: ORDER_MAP[sort] ?? { createdAt: 'desc' }, skip, take: limitNum, include: PRODUCT_INCLUDE }),
    prisma.product.count({ where }),
  ])

  res.json({ success: true, message: 'Products fetched', data: { items, total, page: pageNum, pages: Math.ceil(total / limitNum) } })
})

/**
 * @openapi
 * /products/{slug}:
 *   get:
 *     tags: [Products]
 *     summary: Get a single product by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *         example: momentous-whey-protein-chocolate
 *     responses:
 *       200:
 *         description: Product detail
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Product' }
 *       404:
 *         description: Product not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Error' }
 */
router.get('/:slug', async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: PRODUCT_INCLUDE,
  })

  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found' })
    return
  }

  res.json({ success: true, message: 'Product fetched', data: product })
})

export default router
