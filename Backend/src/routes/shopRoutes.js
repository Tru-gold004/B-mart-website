import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { mapShop } from '../utils/mappers.js';

export function createShopRouter() {
  const router = express.Router();

  router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const rows = db.prepare('SELECT * FROM shops ORDER BY seller_id ASC').all();
    res.json({ shops: rows.map(mapShop) });
  });

  router.put('/me', requireAuth, requireRole('seller'), (req, res) => {
    const db = req.app.locals.db;
    const current = db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(req.user.id);
    if (!current) {
      return res.status(404).json({ message: 'Shop not found.' });
    }

    const { shopName, description, category, state } = req.body || {};
    if (shopName !== undefined && !String(shopName).trim()) {
      return res.status(400).json({ message: 'Shop name is required.' });
    }

    db.prepare(`
      UPDATE shops
      SET shop_name = ?, description = ?, category = ?, state = ?
      WHERE seller_id = ?
    `).run(
      shopName !== undefined ? String(shopName).trim() : current.shop_name,
      description !== undefined ? String(description).trim() : current.description,
      category !== undefined ? String(category).trim() : current.category,
      state !== undefined ? String(state).trim() : current.state,
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(req.user.id);
    res.json({ shop: mapShop(updated) });
  });

  router.get('/:sellerId', (req, res) => {
    const db = req.app.locals.db;
    const sellerId = Number(req.params.sellerId);
    const row = db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(sellerId);
    if (!row) {
      return res.status(404).json({ message: 'Shop not found.' });
    }
    res.json({ shop: mapShop(row) });
  });

  return router;
}
