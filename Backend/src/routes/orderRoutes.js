import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';

const VALID_PAYMENT_METHODS = new Set(['bank_transfer', 'card', 'ussd']);

function hydrateOrders(db, orderRows) {
  if (orderRows.length === 0) return [];
  const getItems = db.prepare('SELECT product_id AS productId, name, qty, unit_price AS unitPrice FROM order_items WHERE order_id = ? ORDER BY id ASC');

  return orderRows.map((o) => ({
    id: o.id,
    buyerId: o.buyer_id,
    sellerId: o.seller_id,
    buyerName: o.buyer_name,
    buyerPhone: o.buyer_phone,
    shopName: o.shop_name,
    date: o.date,
    status: o.status,
    address: o.address,
    paid: Boolean(o.paid),
    paymentMethod: o.payment_method,
    items: getItems.all(o.id),
  }));
}

export function createOrderRouter() {
  const router = express.Router();

  router.use(requireAuth);

  router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const column = req.user.role === 'seller' ? 'o.seller_id' : 'o.buyer_id';
    const rows = db.prepare(`
      SELECT
        o.*,
        u.name AS buyer_name,
        u.phone AS buyer_phone,
        s.shop_name AS shop_name
      FROM orders o
      JOIN users u ON u.id = o.buyer_id
      LEFT JOIN shops s ON s.seller_id = o.seller_id
      WHERE ${column} = ?
      ORDER BY o.created_at DESC, o.id DESC
    `).all(req.user.id);

    res.json({ orders: hydrateOrders(db, rows) });
  });

  router.post('/', requireRole('buyer'), (req, res) => {
    const db = req.app.locals.db;
    const { address, paymentMethod = 'bank_transfer', items: bodyItems } = req.body || {};

    const cleanAddress = String(address || '').trim();
    if (!cleanAddress) {
      return res.status(400).json({ message: 'Enter a delivery address.' });
    }
    if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method.' });
    }

    const requestedItems = Array.isArray(bodyItems) && bodyItems.length > 0
      ? bodyItems
      : db.prepare('SELECT product_id AS productId, qty FROM cart_items WHERE buyer_id = ?').all(req.user.id);

    if (requestedItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    db.exec('BEGIN');
    try {
      const resolved = [];
      for (const entry of requestedItems) {
        const productId = Number(entry.productId);
        const qty = Number(entry.qty);
        if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty < 1) {
          db.exec('ROLLBACK');
          return res.status(400).json({ message: 'Invalid cart item quantity.' });
        }

        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
        if (!product || !product.available) {
          db.exec('ROLLBACK');
          return res.status(400).json({ message: `${product?.name || 'A product'} is no longer available.` });
        }
        if (qty > product.stock) {
          db.exec('ROLLBACK');
          return res.status(400).json({ message: `Not enough stock for ${product.name}.` });
        }
        resolved.push({ product, qty });
      }

      const bySeller = {};
      for (const item of resolved) {
        const sid = item.product.seller_id;
        (bySeller[sid] ||= []).push(item);
      }

      const stamp = Date.now();
      const today = new Date().toISOString().slice(0, 10);
      const createdIds = [];

      const insertOrder = db.prepare(`
        INSERT INTO orders (id, buyer_id, seller_id, date, status, address, paid, payment_method)
        VALUES (?, ?, ?, ?, 'Pending', ?, 0, ?)
      `);
      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, name, qty, unit_price)
        VALUES (?, ?, ?, ?, ?)
      `);
      const updateProductStock = db.prepare(`
        UPDATE products
        SET stock = ?, available = ?
        WHERE id = ?
      `);

      Object.entries(bySeller).forEach(([sellerId, sellerItems], idx) => {
        const orderId = `ORD-${String(stamp).slice(-6)}${idx}`;
        insertOrder.run(orderId, req.user.id, Number(sellerId), today, cleanAddress, paymentMethod);
        createdIds.push(orderId);

        for (const { product, qty } of sellerItems) {
          insertOrderItem.run(orderId, product.id, product.name, qty, product.price);
          const nextStock = product.stock - qty;
          const nextAvailable = nextStock > 0 && product.available ? 1 : 0;
          updateProductStock.run(nextStock, nextAvailable, product.id);
        }
      });

      db.prepare('DELETE FROM cart_items WHERE buyer_id = ?').run(req.user.id);
      db.exec('COMMIT');

      const placeholders = createdIds.map(() => '?').join(', ');
      const createdRows = db.prepare(`
        SELECT o.*, u.name AS buyer_name, u.phone AS buyer_phone, s.shop_name AS shop_name
        FROM orders o
        JOIN users u ON u.id = o.buyer_id
        LEFT JOIN shops s ON s.seller_id = o.seller_id
        WHERE o.id IN (${placeholders})
      `).all(...createdIds);

      res.status(201).json({ orders: hydrateOrders(db, createdRows) });
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  router.patch('/:id/status', (req, res) => {
    const db = req.app.locals.db;
    const { status } = req.body || {};
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isSellerTransition =
      req.user.role === 'seller' &&
      order.seller_id === req.user.id &&
      ((order.status === 'Pending' && status === 'Accepted') ||
        (order.status === 'Accepted' && status === 'Shipped'));

    const isBuyerTransition =
      req.user.role === 'buyer' &&
      order.buyer_id === req.user.id &&
      order.status === 'Shipped' &&
      status === 'Completed';

    if (!isSellerTransition && !isBuyerTransition) {
      return res.status(403).json({ message: 'You are not allowed to make that order status change.' });
    }

    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, order.id);

    const updatedRow = db.prepare(`
      SELECT o.*, u.name AS buyer_name, u.phone AS buyer_phone, s.shop_name AS shop_name
      FROM orders o
      JOIN users u ON u.id = o.buyer_id
      LEFT JOIN shops s ON s.seller_id = o.seller_id
      WHERE o.id = ?
    `).get(order.id);

    res.json({ order: hydrateOrders(db, [updatedRow])[0] });
  });

  return router;
}
