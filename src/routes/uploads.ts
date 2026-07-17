import { Router } from 'express'
import prisma from '../lib/prisma'
import { uploadBuffer } from '../lib/cloudinary'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import { upload } from '../middleware/upload'

const router = Router()

/**
 * @openapi
 * /uploads/avatar:
 *   post:
 *     tags: [Uploads]
 *     summary: Upload or replace the current user's avatar
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Image file (jpg, png, webp) — max 5 MB
 *     responses:
 *       200:
 *         description: Avatar uploaded — returns updated user
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       400:
 *         description: No file provided
 *       401:
 *         description: Unauthorized
 */
router.post('/avatar', requireAuth, upload.single('avatar'), async (req: AuthRequest, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file provided' })
    return
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder:    'velora-health/avatars',
    public_id: req.userId,   // overwrite on re-upload — no orphaned files
    overwrite: true,
    transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'face' }],
  })

  const user = await prisma.user.update({
    where:  { id: req.userId },
    data:   { avatarUrl: result.secure_url },
    select: { id: true, name: true, email: true, phone: true, avatarUrl: true, createdAt: true },
  })

  res.json({ success: true, message: 'Avatar uploaded successfully', data: user })
})

export default router
