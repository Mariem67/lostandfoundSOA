import { Router } from 'express';
import { userClient, call } from '../grpc/clients';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const result = await call(userClient, 'Register', { name, email, password });
    if (!result.ok) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'user service is down' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await call(userClient, 'Login', { email, password });
    if (!result.ok) {
      return res.status(401).json(result);
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'user service is down' });
  }
});

export default router;
