# B Mart Backend

Express + SQLite (`node:sqlite`) + Multer backend for the B Mart mini e-commerce application.

## Quick Start

```bash
cd Backend
npm install
npm run db:seed
npm run dev
```

The API runs on `http://localhost:5000` by default (configurable in `.env`).

## Database Setup (Automatic & Manual)

- **Automatic:** Starting the server (`npm start` or `npm run dev`) runs `database/schema.sql` (`CREATE TABLE IF NOT EXISTS ...`) and seeds demo data once if `users` is empty.
- **Manual / CLI:**
  - Initialize empty tables only: `npm run db:init`
  - Initialize and insert seed data: `npm run db:seed`
  - Inspect/edit SQLite file directly: `database/bmart.db` (compatible with DB Browser for SQLite or any SQLite client).

## Image Uploads

Seller product photos are uploaded via `multipart/form-data` (`image` field) using `multer`, saved to `Backend/uploads/`, and served statically at `/uploads/<filename>`. Seeded catalog photos are served from `/catalog/<filename>`.
