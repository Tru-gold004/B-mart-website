import express from 'express';
import bcrypt from 'bcryptjs';
import { requireAuth, signToken } from '../middleware/auth.js';
import { mapShop, mapUser } from '../utils/mappers.js';

export function createAuthRouter() {
  const router = express.Router();

  router.post('/auth/signup', (req, res) => {
    const db = req.app.locals.db;
    const { name, email, password, role, shopName, category, state } = req.body || {};

    if (!['buyer', 'seller'].includes(role)) {
      return res.status(400).json({ message: 'Please choose whether you are a Buyer or a Seller.' });
    }
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ message: 'Valid email is required.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (role === 'seller' && (!shopName || !String(shopName).trim())) {
      return res.status(400).json({ message: 'Shop name is required for sellers.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ message: 'That email is already registered.' });
    }

    const passwordHash = bcrypt.hashSync(String(password), 10);
    const cleanState = String(state || '').trim();

    db.exec('BEGIN');
    try {
      const userResult = db.prepare(`
        INSERT INTO users (name, email, password_hash, role, phone, address, state)
        VALUES (?, ?, ?, ?, '', '', ?)
      `).run(String(name).trim(), cleanEmail, passwordHash, role, cleanState);

      const userId = Number(userResult.lastInsertRowid);
      let shopRow = null;

      if (role === 'seller') {
        db.prepare(`
          INSERT INTO shops (seller_id, shop_name, description, category, state, verified)
          VALUES (?, ?, '', ?, ?, 0)
        `).run(userId, String(shopName).trim(), String(category || 'Tailoring and Fashion Supplies').trim(), cleanState || 'Lagos');
        shopRow = db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(userId);
      }

      const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      db.exec('COMMIT');

      const user = mapUser(userRow);
      const token = signToken(user);
      return res.status(201).json({ token, user, shop: mapShop(shopRow) });
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  router.post('/auth/login', (req, res) => {
    const db = req.app.locals.db;
    const { email, password, role } = req.body || {};

    if (!['buyer', 'seller'].includes(role)) {
      return res.status(400).json({ message: 'Please select Seller or Buyer.' });
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = ? AND role = ?').get(cleanEmail, role);
    if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
      return res.status(401).json({ message: 'Wrong email, password or role.' });
    }

    const user = mapUser(row);
    const shopRow = row.role === 'seller'
      ? db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(row.id)
      : null;

    const token = signToken(user);
    return res.json({ token, user, shop: mapShop(shopRow) });
  });

  router.get('/auth/me', requireAuth, (req, res) => {
    const db = req.app.locals.db;
    const shopRow = req.user.role === 'seller'
      ? db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(req.user.id)
      : null;
    res.json({ user: req.user, shop: mapShop(shopRow) });
  });

  router.put('/users/me', requireAuth, (req, res) => {
    const db = req.app.locals.db;
    const { name, phone, address, state } = req.body || {};

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Name cannot be empty.' });
    }

    const updatedName = name !== undefined ? String(name).trim() : req.user.name;
    const updatedPhone = phone !== undefined ? String(phone).trim() : req.user.phone;
    const updatedAddress = address !== undefined ? String(address).trim() : req.user.address;
    const updatedState = state !== undefined ? String(state).trim() : req.user.state;

    db.prepare(`
      UPDATE users
      SET name = ?, phone = ?, address = ?, state = ?
      WHERE id = ?
    `).run(updatedName, updatedPhone, updatedAddress, updatedState, req.user.id);

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: mapUser(row) });
  });

  return router;
}
