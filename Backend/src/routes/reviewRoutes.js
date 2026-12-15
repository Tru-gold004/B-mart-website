import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { mapReview } from '../utils/mappers.js';

export function createReviewRouter() {
  const router = express.Router();

  router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const { productId } = req.query;

    if (productId !== undefined && productId !== '') {
      const rows = db.prepare(`
        SELECT r.*, u.name AS buyer_name
        FROM reviews r
        JOIN users u ON u.id = r.buyer_id
        WHERE r.product_id = ?
        ORDER BY r.id DESC
      `).all(Number(productId));
      return res.json({ reviews: rows.map(mapReview) });
    }

    const rows = db.prepare(`
      SELECT r.*, u.name AS buyer_name
      FROM reviews r
      JOIN users u ON u.id = r.buyer_id
      ORDER BY r.id DESC
    `).all();
    res.json({ reviews: rows.map(mapReview) });
  });

  router.post('/', requireAuth, requireRole('buyer'), (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.body?.productId);
    const rating = Number(req.body?.rating);
    const comment = String(req.body?.comment || '').trim();

    if (!Number.isInteger(productId)) {
      return res.status(400).json({ message: 'Valid productId is required.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }
    if (!comment) {
      return res.status(400).json({ message: 'Comment is required.' });
    }

    const completedPurchase = db.prepare(`
      SELECT 1
      FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      WHERE o.buyer_id = ? AND o.status = 'Completed' AND oi.product_id = ?
      LIMIT 1
    `).get(req.user.id, productId);

    if (!completedPurchase) {
      return res.status(403).json({ message: 'You can only review products from a completed order.' });
    }

    const result = db.prepare(`
      INSERT INTO reviews (product_id, buyer_id, rating, comment)
      VALUES (?, ?, ?, ?)
    `).run(productId, req.user.id, rating, comment);

    const row = db.prepare(`
      SELECT r.*, u.name AS buyer_name
      FROM reviews r
      JOIN users u ON u.id = r.buyer_id
      WHERE r.id = ?
    `).get(Number(result.lastInsertRowid));

    res.status(201).json({ review: mapReview(row) });
  });

  return router;
}
