import { Router } from 'express';
import { itemClient, call } from '../grpc/clients';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/items?type=lost  or  /api/items?type=found  or  /api/items
router.get('/', async (req, res) => {
  const type = (req.query.type as string) || '';
  try {
    const result = await call(itemClient, 'ListItems', { type });
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'item service error' });
  }
});

// POST /api/items  (must be logged in)
router.post('/', requireAuth, async (req, res) => {
  const { type, name, location, contact } = req.body;
  const posted_by = (req as any).userId;
  try {
    const result = await call(itemClient, 'PostItem', { posted_by, type, name, location, contact });
    if (!result.ok) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'item service error' });
  }
});

// POST /api/items/:id/claim  (must be logged in)
router.post('/:id/claim', requireAuth, async (req, res) => {
  const item_id = req.params.id;
  const claimed_by = (req as any).userId;
  try {
    const result = await call(itemClient, 'ClaimItem', { item_id, claimed_by });
    if (!result.ok) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'item service error' });
  }
});

// DELETE /api/items/:id  (must be the poster)
router.delete('/:id', requireAuth, async (req, res) => {
  const item_id = req.params.id;
  const user_id = (req as any).userId;
  try {
    const result = await call(itemClient, 'DeleteItem', { item_id, user_id });
    if (!result.ok) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'item service error' });
  }
});

export default router;
