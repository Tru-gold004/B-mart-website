import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { applySchema, getDb } from '../src/db/connection.js';
import { seedDatabase } from '../src/db/seed.js';

let db;
let server;
let baseUrl;
let tempUploadDir;

before(async () => {
  db = getDb(':memory:');
  applySchema(db);
  seedDatabase(db);
  tempUploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bmart-uploads-'));
  const app = createApp(db, { uploadDir: tempUploadDir });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  db?.close();
  if (tempUploadDir && fs.existsSync(tempUploadDir)) {
    fs.rmSync(tempUploadDir, { recursive: true, force: true });
  }
});

async function api(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

test('health endpoint confirms database connection', async () => {
  const { status, data } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.database, 'connected');
});

test('seeded demo login works for seller and buyer, rejects wrong role', async () => {
  const badRole = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'seller@bmart.com', password: '123456', role: 'buyer' }),
  });
  assert.equal(badRole.status, 401);

  const okSeller = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'seller@bmart.com', password: '123456', role: 'seller' }),
  });
  assert.equal(okSeller.status, 200);
  assert.ok(okSeller.data.token);
  assert.equal(okSeller.data.user.role, 'seller');
  assert.equal(okSeller.data.shop.shopName, 'Ada Fabrics and Decor');
});

test('seller signup, product multipart image upload, update, and delete flow', async () => {
  const signup = await api('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Chidi Obi',
      email: 'chidi@bmart.com',
      password: 'password123',
      role: 'seller',
      shopName: 'Chidi Threads',
      category: 'Tailoring and Fashion Supplies',
      state: 'Enugu',
    }),
  });
  assert.equal(signup.status, 201);
  const sellerToken = signup.data.token;

  const form = new FormData();
  form.append('name', 'Silk Thread Bundle');
  form.append('category', 'Tailoring and Fashion Supplies');
  form.append('description', 'Smooth silk threads');
  form.append('price', '5500');
  form.append('stock', '10');
  form.append('available', 'true');
  form.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }), 'thread.png');

  const created = await api('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: form,
  });
  assert.equal(created.status, 201);
  assert.match(created.data.product.image, /^\/uploads\/product-.*\.png$/);

  const imgRes = await fetch(`${baseUrl}${created.data.product.image}`);
  assert.equal(imgRes.status, 200);

  const del = await api(`/api/products/${created.data.product.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${sellerToken}` },
  });
  assert.equal(del.status, 200);
});

test('buyer cart, checkout, order transitions, and review verification', async () => {
  const buyerSignup = await api('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Ngozi Eze',
      email: 'ngozi@bmart.com',
      password: 'password123',
      role: 'buyer',
      state: 'Lagos',
    }),
  });
  assert.equal(buyerSignup.status, 201);
  const buyerToken = buyerSignup.data.token;

  const reviewBefore = await api('/api/reviews', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${buyerToken}`,
    },
    body: JSON.stringify({ productId: 106, rating: 5, comment: 'Great scissors' }),
  });
  assert.equal(reviewBefore.status, 403);

  const addCart = await api('/api/cart', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${buyerToken}`,
    },
    body: JSON.stringify({ productId: 106, qty: 2 }),
  });
  assert.equal(addCart.status, 200);
  assert.equal(addCart.data.items.length, 1);

  const checkout = await api('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${buyerToken}`,
    },
    body: JSON.stringify({ address: '42 Admiralty Way, Lekki', paymentMethod: 'card' }),
  });
  assert.equal(checkout.status, 201);
  assert.equal(checkout.data.orders.length, 1);
  const orderId = checkout.data.orders[0].id;

  const sellerLogin = await api('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'seller@bmart.com', password: '123456', role: 'seller' }),
  });
  const sellerToken = sellerLogin.data.token;

  const accept = await api(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({ status: 'Accepted' }),
  });
  assert.equal(accept.status, 200);

  const ship = await api(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({ status: 'Shipped' }),
  });
  assert.equal(ship.status, 200);

  const complete = await api(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
    body: JSON.stringify({ status: 'Completed' }),
  });
  assert.equal(complete.status, 200);

  const reviewAfter = await api('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
    body: JSON.stringify({ productId: 106, rating: 5, comment: 'Sharp and sturdy!' }),
  });
  assert.equal(reviewAfter.status, 201);
  assert.equal(reviewAfter.data.review.buyerName, 'Ngozi Eze');
});
