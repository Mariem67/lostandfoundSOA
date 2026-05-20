import { Router } from 'express';
import { activityClient, call } from '../grpc/clients';

const router = Router();

// GET /api/activity - get recent activity feed
router.get('/', async (req, res) => {
  const limit = parseInt(req.query.limit as string) || 10;
  try {
    const result = await call(activityClient, 'GetRecentActivity', { limit });
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'activity service error' });
  }
});

// GET /api/activity/stats - get board statistics
router.get('/stats', async (_req, res) => {
  try {
    const result = await call(activityClient, 'GetStats', {});
    res.json(result);
  } catch (e) {
    res.status(500).json({ ok: false, message: 'activity service error' });
  }
});

export default router;
