import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { ROLES } from '../utils/roles.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
    const normalizedRole = role.toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();
    if (![ROLES.CITIZEN, ROLES.OFFICER, ROLES.ANALYST].includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    const existing = await query('SELECT id FROM users WHERE lower(email)=lower($1) LIMIT 1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role',
      [name.trim(), normalizedEmail, hash, normalizedRole]
    );
    res.json(rows[0]);
  } catch (e) {
    if (e.message && e.message.includes('duplicate key')) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const normalizedEmail = email.trim().toLowerCase();
    const { rows } = await query('SELECT * FROM users WHERE lower(email)=lower($1) ORDER BY id DESC LIMIT 1', [normalizedEmail]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const payload = { id: user.id, role: user.role, name: user.name, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
