import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { removeUploadedFile } from '../middleware/upload.js';
import { mapProduct, mapReview, mapShop } from '../utils/mappers.js';

function parseBoolean(value, fallback = true) {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === '1' || value === 1) return true;
  if (value === 'false' || value === '0' || value === 0) return false;
  return fallback;
}

export function createProductRouter(upload, uploadDir) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const { q, category, state, maxPrice, minRating, sellerId, onlyAvailable } = req.query;

    const conditions = [];
    const params = [];

    if (onlyAvailable === 'true') {
      conditions.push('p.available = 1');
    }
    if (q && String(q).trim()) {
      conditions.push('LOWER(p.name) LIKE ?');
      params.push(`%${String(q).trim().toLowerCase()}%`);
    }
    if (category && String(category).trim()) {
      conditions.push('p.category = ?');
      params.push(String(category).trim());
    }
    if (state && String(state).trim()) {
      conditions.push('s.state = ?');
      params.push(String(state).trim());
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const numMax = Number(maxPrice);
      if (!Number.isNaN(numMax)) {
        conditions.push('p.price <= ?');
        params.push(numMax);
      }
    }
    if (sellerId !== undefined && sellerId !== '') {
      conditions.push('p.seller_id = ?');
      params.push(Number(sellerId));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT
        p.*,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        COUNT(r.id) AS review_count
      FROM products p
      LEFT JOIN shops s ON s.seller_id = p.seller_id
      LEFT JOIN reviews r ON r.product_id = p.id
      ${whereClause}
      GROUP BY p.id
      ${minRating && Number(minRating) > 0 ? 'HAVING COALESCE(AVG(r.rating), 0) >= ?' : ''}
      ORDER BY p.id ASC
    `;

    if (minRating && Number(minRating) > 0) {
      params.push(Number(minRating));
    }

    const rows = db.prepare(sql).all(...params);
    res.json({ products: rows.map(mapProduct) });
  });

  router.get('/:id', (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId)) {
      return res.status(400).json({ message: 'Invalid product ID.' });
    }

    const productRow = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!productRow) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const shopRow = db.prepare('SELECT * FROM shops WHERE seller_id = ?').get(productRow.seller_id);
    const reviewRows = db.prepare(`
      SELECT r.*, u.name AS buyer_name
      FROM reviews r
      JOIN users u ON u.id = r.buyer_id
      WHERE r.product_id = ?
      ORDER BY r.id DESC
    `).all(productId);

    res.json({
      product: mapProduct(productRow),
      shop: mapShop(shopRow),
      reviews: reviewRows.map(mapReview),
    });
  });

  router.post('/', requireAuth, requireRole('seller'), upload.single('image'), (req, res) => {
    const db = req.app.locals.db;
    const { name, category, description, price, stock, available } = req.body || {};

    const cleanName = String(name || '').trim();
    const numPrice = Number(price);
    const numStock = Number(stock);

    if (!cleanName || price === undefined || price === '' || stock === undefined || stock === '') {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`, uploadDir);
      return res.status(400).json({ message: 'Name, price and stock are required.' });
    }
    if (Number.isNaN(numPrice) || numPrice < 0 || Number.isNaN(numStock) || numStock < 0 || !Number.isInteger(numStock)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`, uploadDir);
      return res.status(400).json({ message: 'Price must be >= 0 and stock must be a whole number >= 0.' });
    }

    const shop = db.prepare('SELECT category FROM shops WHERE seller_id = ?').get(req.user.id);
    const cleanCategory = String(category || shop?.category || 'Tailoring and Fashion Supplies').trim();
    const cleanDescription = String(description || '').trim();
    const isAvailable = parseBoolean(available, true) ? 1 : 0;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = db.prepare(`
      INSERT INTO products (seller_id, name, category, description, price, stock, available, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, cleanName, cleanCategory, cleanDescription, numPrice, numStock, isAvailable, imageUrl);

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(result.lastInsertRowid));
    res.status(201).json({ product: mapProduct(created) });
  });

  router.put('/:id', requireAuth, requireRole('seller'), upload.single('image'), (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);

    if (!existing) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`, uploadDir);
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (existing.seller_id !== req.user.id) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`, uploadDir);
      return res.status(403).json({ message: 'You can only edit your own products.' });
    }

    const { name, category, description, price, stock, available, removeImage } = req.body || {};

    const nextName = name !== undefined ? String(name).trim() : existing.name;
    const nextCategory = category !== undefined ? String(category).trim() : existing.category;
    const nextDescription = description !== undefined ? String(description).trim() : existing.description;
    const nextPrice = price !== undefined && price !== '' ? Number(price) : Number(existing.price);
    const nextStock = stock !== undefined && stock !== '' ? Number(stock) : Number(existing.stock);
    const nextAvailable = available !== undefined ? (parseBoolean(available, true) ? 1 : 0) : existing.available;

    if (!nextName || Number.isNaN(nextPrice) || nextPrice < 0 || Number.isNaN(nextStock) || nextStock < 0 || !Number.isInteger(nextStock)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`, uploadDir);
      return res.status(400).json({ message: 'Invalid product name, price, or stock.' });
    }

    let nextImage = existing.image;
    if (req.file) {
      nextImage = `/uploads/${req.file.filename}`;
      removeUploadedFile(existing.image, uploadDir);
    } else if (parseBoolean(removeImage, false)) {
      removeUploadedFile(existing.image, uploadDir);
      nextImage = null;
    }

    db.prepare(`
      UPDATE products
      SET name = ?, category = ?, description = ?, price = ?, stock = ?, available = ?, image = ?
      WHERE id = ?
    `).run(nextName, nextCategory, nextDescription, nextPrice, nextStock, nextAvailable, nextImage, productId);

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    res.json({ product: mapProduct(updated) });
  });

  router.delete('/:id', requireAuth, requireRole('seller'), (req, res) => {
    const db = req.app.locals.db;
    const productId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);

    if (!existing) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (existing.seller_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own products.' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(productId);
    removeUploadedFile(existing.image, uploadDir);
    res.json({ ok: true });
  });

  return router;
}
