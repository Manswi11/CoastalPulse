import express from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { ROLES } from '../utils/roles.js';
import { upload } from '../utils/storage.js';
import { query } from '../db.js';

const router = express.Router();

const REPORT_SELECT = `
  SELECT id,
         user_id,
         role_at_submission,
         event_type,
         event_type AS hazard_type,
         description,
         description AS text,
         latitude,
         longitude,
         latitude AS lat,
         longitude AS lng,
         location_name,
         media_path,
         status,
         severity,
         CASE WHEN status = 'verified' THEN 'True' ELSE 'False' END AS is_verified,
         created_at,
         updated_at
  FROM reports
`;
function buildReportFilters(queryParams, { publicOnly = false } = {}) {
  const filters = [];
  const values = [];

  if (publicOnly) {
    values.push('verified');
    filters.push(`status = $${values.length}`);
  }

  if (queryParams.event_type) {
    values.push(queryParams.event_type);
    filters.push(`event_type = $${values.length}`);
  }

  if (queryParams.status && !publicOnly) {
    values.push(queryParams.status);
    filters.push(`status = $${values.length}`);
  }

  const limit = Math.min(Math.max(Number(queryParams.limit) || 50, 1), 100);
  values.push(limit);

  return {
    where: filters.length ? `WHERE ${filters.join(' AND ')}` : '',
    values,
    limitPlaceholder: `$${values.length}`
  };
}

router.get('/public', async (req, res) => {
  try {
    const { where, values, limitPlaceholder } = buildReportFilters(req.query, { publicOnly: true });
    const { rows } = await query(
      `${REPORT_SELECT}
       ${where}
       ORDER BY created_at DESC
       LIMIT ${limitPlaceholder}`,
      values
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/user/:id', authRequired, requireRole(ROLES.CITIZEN), async (req, res) => {
  const { id } = req.params;

  
  if (String(req.user.id) !== String(id)) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  try {
    const { rows } = await query(
      `SELECT id, event_type, event_type AS hazard_type, description, description AS text,
              latitude, longitude, latitude AS lat, longitude AS lng, location_name,
              media_path, status,
              CASE WHEN status = 'verified' THEN 'True' ELSE 'False' END AS is_verified,
              created_at, updated_at
       FROM reports
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [id]
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});




router.post('/', authRequired, requireRole(ROLES.CITIZEN, ROLES.OFFICER), upload.single('media'), async (req, res) => {
  try {
    const { event_type, description, latitude, longitude, location_name } = req.body;
    if (!event_type) {
      return res.status(400).json({ error: 'event_type is required' });
    }
    const media_path = req.file ? `/uploads/${req.file.filename}` : null;
    const { rows } = await query(
      `INSERT INTO reports (user_id, role_at_submission, event_type, description, latitude, longitude, location_name, media_path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [req.user.id, req.user.role, event_type, description, latitude || null, longitude || null, location_name || null, media_path]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});


router.get('/', authRequired, requireRole(ROLES.OFFICER, ROLES.ANALYST), async (req, res) => {
  try {
    const { where, values, limitPlaceholder } = buildReportFilters(req.query);
    const { rows } = await query(
      `${REPORT_SELECT}
       ${where}
       ORDER BY created_at DESC
       LIMIT ${limitPlaceholder}`,
      values
    );
    console.log("GET /reports:", rows[0]);
    res.json(rows);
    
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});


router.patch('/:id/status', authRequired, requireRole(ROLES.ANALYST), async (req, res) => {
  const { id } = req.params;
  const { status, severity } = req.body;

  if (!['verified', 'rejected', 'in_review'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const { rows } = await query(
    `UPDATE reports
     SET status = $1,
         severity = $2,
         updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status, severity, id]
  );

  if (!rows[0]) {
    return res.status(404).json({ error: 'Report not found' });
  }

  res.json(rows[0]);
});

export default router;
