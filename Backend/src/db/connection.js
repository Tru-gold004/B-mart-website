import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';

let dbInstance = null;

/**
 * Returns the singleton SQLite database connection, creating the parent
 * directory and enabling foreign keys and WAL mode on first access.
 */
export function getDb(customPath) {
  if (dbInstance && !customPath) return dbInstance;

  const targetPath = customPath || env.dbPath;
  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (targetPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

/**
 * Runs database/schema.sql against the provided database instance.
 */
export function applySchema(db = getDb()) {
  const schemaPath = path.join(env.backendRoot, 'database', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
