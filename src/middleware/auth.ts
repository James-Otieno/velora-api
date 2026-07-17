import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken, type TokenPayload } from '../lib/jwt'

export interface AuthRequest extends Request {
  userId?:    string
  email?:     string
  name?:      string
  role?:      string
  avatarUrl?: string | null
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'No token provided' })
    return
  }

  const token = header.slice(7)
  try {
    const payload: TokenPayload = verifyAccessToken(token)
    req.userId    = payload.userId
    req.email     = payload.email
    req.name      = payload.name
    req.role      = payload.role
    req.avatarUrl = payload.avatarUrl
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}
