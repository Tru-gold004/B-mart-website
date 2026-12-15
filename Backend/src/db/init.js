import { applySchema, closeDb, getDb } from './connection.js';

const db = getDb();
applySchema(db);
console.log('Database schema initialized successfully.');
closeDb();
