import express from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { ROLES } from '../utils/roles.js';
import { query } from '../db.js';

const router = express.Router();


router.get('/metrics', authRequired, requireRole(ROLES.ANALYST), async (req, res) => {
  const total = await query('SELECT COUNT(*) FROM reports');
  const byStatus = await query('SELECT status, COUNT(*) FROM reports GROUP BY status');
  const byEvent = await query('SELECT event_type, COUNT(*) FROM reports GROUP BY event_type');
  res.json({
    totals: Number(total.rows[0].count),
    byStatus: byStatus.rows,
    byEvent: byEvent.rows,
   
    placeholders: {
      socialTrends: true,
      sentiment: true,
      hotspots: true
    }
  });
});

export default router;
