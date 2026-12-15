import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';

function getCartItems(db, buyerId) {
  return db.prepare(`
    SELECT product_id AS productId, qty
    FROM cart_items
    WHERE buyer_id = ?
    ORDER BY product_id ASC
  `).all(buyerId);
}

export function createCartRouter() {
  const router = express.Router();

  router.use(requireAuth, requireRole('buyer'));

  router.get('/', (req, res) => {
    const db = req.app.locals.db;
    res.json({ items: getCartItems(db, req.user.id) });
  });

  router.post('/', (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.body?.productId);
    const qty = Number(req.body?.qty ?? 1);

    if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Valid productId and positive quantity are required.' });
    }

    const product = db.prepare('SELECT id, stock, available FROM products WHERE id = ?').get(productId);
    if (!product || !product.available || product.stock < 1) {
      return res.status(400).json({ message: 'Product is currently unavailable.' });
    }

    const existing = db.prepare('SELECT qty FROM cart_items WHERE buyer_id = ? AND product_id = ?').get(req.user.id, productId);
    const nextQty = (existing?.qty || 0) + qty;
    if (nextQty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock.` });
    }

    if (existing) {
      db.prepare('UPDATE cart_items SET qty = ? WHERE buyer_id = ? AND product_id = ?').run(nextQty, req.user.id, productId);
    } else {
      db.prepare('INSERT INTO cart_items (buyer_id, product_id, qty) VALUES (?, ?, ?)').run(req.user.id, productId, nextQty);
    }

    res.json({ items: getCartItems(db, req.user.id) });
  });

  router.put('/:productId', (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.params.productId);
    const qty = Number(req.body?.qty);

    if (!Number.isInteger(productId) || Number.isNaN(qty)) {
      return res.status(400).json({ message: 'Invalid product ID or quantity.' });
    }

    if (qty <= 0) {
      db.prepare('DELETE FROM cart_items WHERE buyer_id = ? AND product_id = ?').run(req.user.id, productId);
      return res.json({ items: getCartItems(db, req.user.id) });
    }

    const product = db.prepare('SELECT id, stock, available FROM products WHERE id = ?').get(productId);
    if (!product || !product.available) {
      return res.status(400).json({ message: 'Product is currently unavailable.' });
    }
    if (!Number.isInteger(qty) || qty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} in stock.` });
    }

    db.prepare(`
      INSERT INTO cart_items (buyer_id, product_id, qty)
      VALUES (?, ?, ?)
      ON CONFLICT(buyer_id, product_id) DO UPDATE SET qty = excluded.qty
    `).run(req.user.id, productId, qty);

    res.json({ items: getCartItems(db, req.user.id) });
  });

  router.delete('/:productId', (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.params.productId);
    db.prepare('DELETE FROM cart_items WHERE buyer_id = ? AND product_id = ?').run(req.user.id, productId);
    res.json({ items: getCartItems(db, req.user.id) });
  });

  router.delete('/', (req, res) => {
    const db = req.app.locals.db;
    db.prepare('DELETE FROM cart_items WHERE buyer_id = ?').run(req.user.id);
    res.json({ items: [] });
  });

  return router;
}
