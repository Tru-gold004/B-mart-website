import { env } from './config/env.js';
import { applySchema, getDb } from './db/connection.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';

const db = getDb();
applySchema(db);
seedDatabase(db);

const app = createApp(db);

app.listen(env.port, () => {
  console.log(`B Mart API listening on http://localhost:${env.port}`);
});
