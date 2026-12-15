import fs from 'node:fs';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { createUploadMiddleware } from './middleware/upload.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createShopRouter } from './routes/shopRoutes.js';
import { createProductRouter } from './routes/productRoutes.js';
import { createCartRouter } from './routes/cartRoutes.js';
import { createOrderRouter } from './routes/orderRoutes.js';
import { createReviewRouter } from './routes/reviewRoutes.js';

export function createApp(db, options = {}) {
  const uploadDir = options.uploadDir || env.uploadDir;
  const catalogDir = options.catalogDir || env.catalogAssetsDir;
  const app = express();

  app.locals.db = db;

  app.use(cors({
    origin: options.clientOrigin || env.clientOrigin,
    credentials: true,
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  fs.mkdirSync(uploadDir, { recursive: true });
  app.use('/uploads', express.static(uploadDir));
  if (fs.existsSync(catalogDir)) {
    app.use('/catalog', express.static(catalogDir));
  }

  const upload = createUploadMiddleware(uploadDir);

  app.get('/api/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ ok: true, database: 'connected' });
  });

  app.use('/api', createAuthRouter());
  app.use('/api/shops', createShopRouter());
  app.use('/api/products', createProductRouter(upload, uploadDir));
  app.use('/api/cart', createCartRouter());
  app.use('/api/orders', createOrderRouter());
  app.use('/api/reviews', createReviewRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
