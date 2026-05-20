import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DB_PATH || './data/items.db';

const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id         TEXT PRIMARY KEY,
    posted_by  TEXT NOT NULL,
    type       TEXT NOT NULL,
    name       TEXT NOT NULL,
    location   TEXT NOT NULL,
    contact    TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'available',
    claimed_by TEXT,
    created_at TEXT NOT NULL
  );
`);

console.log('items database ready at', DB_PATH);

export default db;
