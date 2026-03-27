// Uses Node.js built-in sqlite (node:sqlite), available from Node 22.5+.
// No native compilation required.
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'decisions.db');

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!db) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');
    initSchema(db);
  }
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS decisions (
      id             TEXT PRIMARY KEY,
      project        TEXT NOT NULL,
      title          TEXT NOT NULL,
      date_created   TEXT NOT NULL,
      date_updated   TEXT NOT NULL,
      status         TEXT NOT NULL DEFAULT 'Draft',
      author         TEXT NOT NULL DEFAULT '',
      context        TEXT NOT NULL DEFAULT '',
      decision       TEXT NOT NULL DEFAULT '',
      alternatives   TEXT NOT NULL DEFAULT '[]',
      consequences   TEXT NOT NULL DEFAULT '',
      outcome        TEXT NOT NULL DEFAULT '',
      lesson         TEXT NOT NULL DEFAULT '',
      ai_suggested   INTEGER NOT NULL DEFAULT 0,
      ai_accepted    INTEGER NOT NULL DEFAULT 0,
      ai_notes       TEXT NOT NULL DEFAULT '',
      superseded_by  TEXT REFERENCES decisions(id)
    );

    CREATE TABLE IF NOT EXISTS id_counter (
      key   TEXT PRIMARY KEY,
      value INTEGER NOT NULL DEFAULT 0
    );

    INSERT OR IGNORE INTO id_counter (key, value) VALUES ('decision', 0);
  `);
}

export function nextDecisionId(db: DatabaseSync): string {
  db.exec("UPDATE id_counter SET value = value + 1 WHERE key = 'decision'");
  const row = db.prepare("SELECT value FROM id_counter WHERE key = 'decision'").get() as {
    value: number;
  };
  return `DEC-${String(row.value).padStart(3, '0')}`;
}
