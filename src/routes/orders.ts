import { Router } from 'express'
import prisma from '../lib/prisma'
import { requireAuth, type AuthRequest } from '../middleware/auth'

const router = Router()
router.use(requireAuth) // every order route requires auth

interface OrderItemInput {
  productId: string
  name:      string
  imageUrl:  string
  price:     number
  qty:       number
}

const ORDER_INCLUDE = { items: true } as const

/**
 * @openapi
 * /orders:
 *   post:
 *     tags: [Orders]
 *     summary: Place a new order
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items, paymentMethod, deliveryName, deliveryEmail, deliveryAddress, county, subtotal, shipping, total]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [productId, name, imageUrl, price, qty]
 *                   properties:
 *                     productId: { type: string }
 *                     name:      { type: string }
 *                     imageUrl:  { type: string }
 *                     price:     { type: integer, example: 9500 }
 *                     qty:       { type: integer, example: 2 }
 *               paymentMethod:   { type: string, example: M-Pesa }
 *               deliveryName:    { type: string, example: James Ochieng }
 *               deliveryEmail:   { type: string, example: james@velorahealth.co.ke }
 *               deliveryAddress: { type: string, example: "Westlands, Nairobi" }
 *               county:          { type: string, example: Nairobi }
 *               subtotal:        { type: integer, example: 19000 }
 *               shipping:        { type: integer, example: 0 }
 *               total:           { type: integer, example: 19000 }
 *     responses:
 *       201:
 *         description: Order placed
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Order' }
 *       400:
 *         description: Validation error
 */
router.post('/', async (req: AuthRequest, res) => {
  const { items, paymentMethod, deliveryName, deliveryEmail, deliveryAddress, county, subtotal, shipping, total } = req.body as {
    items:           OrderItemInput[]
    paymentMethod:   string
    deliveryName:    string
    deliveryEmail:   string
    deliveryAddress: string
    county:          string
    subtotal:        number
    shipping:        number
    total:           number
  }

  if (!items?.length) {
    res.status(400).json({ success: false, message: 'Order must contain at least one item' })
    return
  }

  const order = await prisma.order.create({
    data: {
      userId:          req.userId!,
      paymentMethod,
      deliveryName,
      deliveryEmail,
      deliveryAddress,
      county,
      subtotal,
      shipping,
      total,
      trackingNumber: `TRK-${Date.now().toString().slice(-8)}`,
      items: {
        create: items.map((item) => ({
          productId: item.productId,
          name:      item.name,
          imageUrl:  item.imageUrl,
          price:     item.price,
          qty:       item.qty,
        })),
      },
    },
    include: ORDER_INCLUDE,
  })

  res.status(201).json({ success: true, message: 'Order placed successfully', data: order })
})

/**
 * @openapi
 * /orders:
 *   get:
 *     tags: [Orders]
 *     summary: List the current user's orders
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Array of orders (newest first)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Order' }
 */
router.get('/', async (req: AuthRequest, res) => {
  const orders = await prisma.order.findMany({
    where:   { userId: req.userId },
    include: ORDER_INCLUDE,
    orderBy: { placedAt: 'desc' },
  })
  res.json({ success: true, message: 'Orders fetched', data: orders })
})

/**
 * @openapi
 * /orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Get a single order by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order detail
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Order' }
 *       404:
 *         description: Order not found
 */
router.get('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params as { id: string }
  const order = await prisma.order.findFirst({
    where:   { id, userId: req.userId },
    include: ORDER_INCLUDE,
  })

  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' })
    return
  }

  res.json({ success: true, message: 'Order fetched', data: order })
})

export default router
