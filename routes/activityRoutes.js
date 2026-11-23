import express from 'express';
import { pool } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

// Get activity records
router.get('/', async (req, res) => {
  try {
    const isOwner = req.user?.role === 'owner';
    let query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM user_activity a
      LEFT JOIN users u ON a.user_id = u.id
    `;
    const params = [];

    if (!isOwner) {
      query += ` WHERE a.user_id = $1`;
      params.push(req.user.id);
    }

    query += ` ORDER BY a.created_at DESC LIMIT 100`;

    const result = await pool.query(query, params);

    return res.status(200).json({
      activity: result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        user: row.user_name || 'System',
        action: row.action,
        module: row.module,
        details: row.details,
        ip: row.ip,
        timestamp: row.created_at,
        time: row.created_at,
      })),
    });
  } catch (error) {
    console.error('Get activity error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

export default router;
