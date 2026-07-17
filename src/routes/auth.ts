import { Router } from 'express'
import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt'
import { requireAuth, type AuthRequest } from '../middleware/auth'

const router = Router()

const USER_SELECT = {
  id: true, name: true, email: true,
  phone: true, avatarUrl: true, role: true, createdAt: true,
} as const

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
const PASSWORD_HINT  = 'Password must be at least 8 characters and include uppercase, lowercase, number and special character (@$!%*?&)'

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000

function refreshExpiry() {
  return new Date(Date.now() + REFRESH_TTL_MS)
}

// ── POST /auth/register ───────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string, example: James Ochieng }
 *               email:    { type: string, example: james@velorahealth.co.ke }
 *               password: { type: string, example: password123 }
 *               phone:    { type: string, example: "0712345678" }
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       400: { description: Missing required fields }
 *       409: { description: Email already registered }
 */
router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body as Record<string, string>

  if (!name || !email || !password) {
    res.status(400).json({ success: false, message: 'Name, email and password are required' })
    return
  }

  if (!PASSWORD_REGEX.test(password)) {
    res.status(400).json({ success: false, message: PASSWORD_HINT })
    return
  }

  if (await prisma.user.findUnique({ where: { email } })) {
    res.status(409).json({ success: false, message: 'Email already registered' })
    return
  }

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 12), phone },
    select: USER_SELECT,
  })

  const accessToken  = signAccessToken({ userId: user.id, email: user.email, name: user.name, role: user.role, avatarUrl: user.avatarUrl })
  const refreshToken = signRefreshToken(user.id)
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt: refreshExpiry() } })

  res.status(201).json({ success: true, message: 'Account created successfully', data: { user, accessToken, refreshToken } })
})

// ── POST /auth/login ─────────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: james@velorahealth.co.ke }
 *               password: { type: string, example: password123 }
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthResponse' }
 *       401: { description: Invalid credentials }
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body as Record<string, string>

  if (!email || !password) {
    res.status(400).json({ success: false, message: 'Email and password are required' })
    return
  }

  const user  = await prisma.user.findUnique({ where: { email } })
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false

  if (!user || !valid) {
    res.status(401).json({ success: false, message: 'Invalid credentials' })
    return
  }

  const { passwordHash: _omit, ...safeUser } = user
  const accessToken  = signAccessToken({ userId: user.id, email: user.email, name: user.name, role: user.role, avatarUrl: user.avatarUrl })
  const refreshToken = signRefreshToken(user.id)
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt: refreshExpiry() } })

  res.json({ success: true, message: 'Login successful', data: { user: safeUser, accessToken, refreshToken } })
})

// ── POST /auth/refresh ───────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Rotate refresh token and get a new access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: New token pair
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:  { type: string }
 *                 refreshToken: { type: string }
 *       401: { description: Invalid or expired refresh token }
 */
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string }

  if (!refreshToken) {
    res.status(400).json({ success: false, message: 'Refresh token required' })
    return
  }

  let payload: { userId: string }
  try {
    payload = verifyRefreshToken(refreshToken)
  } catch {
    res.status(401).json({ success: false, message: 'Invalid refresh token' })
    return
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } })
  if (!stored || stored.expiresAt < new Date()) {
    res.status(401).json({ success: false, message: 'Refresh token expired or revoked' })
    return
  }

  await prisma.refreshToken.delete({ where: { token: refreshToken } })

  const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: USER_SELECT })
  if (!user) {
    res.status(401).json({ success: false, message: 'User no longer exists' })
    return
  }

  const newAccess  = signAccessToken({ userId: user.id, email: user.email, name: user.name, role: user.role, avatarUrl: user.avatarUrl })
  const newRefresh = signRefreshToken(user.id)
  await prisma.refreshToken.create({ data: { token: newRefresh, userId: user.id, expiresAt: refreshExpiry() } })

  res.json({ success: true, message: 'Token refreshed', data: { accessToken: newAccess, refreshToken: newRefresh } })
})

// ── POST /auth/logout ────────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout and revoke refresh token
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200: { description: Logged out }
 */
router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string }
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } })
  }
  res.json({ success: true, message: 'Logged out successfully' })
})

// ── GET /auth/me ─────────────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the authenticated user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Current user
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       401: { description: No token / invalid token }
 */
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: USER_SELECT })
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found' })
    return
  }
  res.json({ success: true, message: 'Profile fetched', data: user })
})

// ── PATCH /auth/me ───────────────────────────────────────────────────────────
/**
 * @openapi
 * /auth/me:
 *   patch:
 *     tags: [Auth]
 *     summary: Update profile (name, email, phone)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:  { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *     responses:
 *       200:
 *         description: Updated user
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 */
router.patch('/me', requireAuth, async (req: AuthRequest, res) => {
  const { name, email, phone } = req.body as Partial<Record<string, string>>
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: {
      ...(name  && { name  }),
      ...(email && { email }),
      ...(phone && { phone }),
    },
    select: USER_SELECT,
  })
  res.json({ success: true, message: 'Profile updated', data: user })
})

export default router
