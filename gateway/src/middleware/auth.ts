import { Request, Response, NextFunction } from 'express';
import { userClient, call } from '../grpc/clients';

// attach user info to the request if token is valid
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ ok: false, message: 'no token provided' });
  }

  const token = header.replace('Bearer ', '');

  try {
    const result = await call(userClient, 'ValidateToken', { token });
    if (!result.ok) {
      return res.status(401).json({ ok: false, message: 'invalid token' });
    }

    // add user info to request so routes can use it
    (req as any).userId = result.user_id;
    (req as any).userName = result.name;
    next();
  } catch (e) {
    res.status(500).json({ ok: false, message: 'auth service error' });
  }
}
