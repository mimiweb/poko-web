import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const file = process.env.DB_PATH || path.resolve('data/poko.db');
fs.mkdirSync(path.dirname(file), { recursive: true });
export const db = new DatabaseSync(file);

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS wishes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT NOT NULL UNIQUE,
  nick        TEXT NOT NULL,
  wish        TEXT NOT NULL,           -- 비공개: 주인 API에서만 읽음
  theme       TEXT NOT NULL,
  owner_hash  TEXT NOT NULL,           -- 주인 토큰의 SHA-256 (원문은 저장하지 않음)
  from_nick   TEXT,
  created_at  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS cheers (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  wish_id       INTEGER NOT NULL REFERENCES wishes(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  visitor_hash  TEXT NOT NULL,
  created_at    INTEGER NOT NULL,
  UNIQUE (wish_id, visitor_hash)
);
CREATE INDEX IF NOT EXISTS cheers_wish ON cheers (wish_id, id);
`);

export const q = {
  insertWish: db.prepare('INSERT INTO wishes (slug, nick, wish, theme, owner_hash, from_nick, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'),
  // 공개용 조회: wish 컬럼을 고르지 않습니다.
  publicBySlug: db.prepare('SELECT id, slug, nick, theme, owner_hash, from_nick FROM wishes WHERE slug = ?'),
  wishBySlug: db.prepare('SELECT id, wish, owner_hash FROM wishes WHERE slug = ?'),
  updateWish: db.prepare('UPDATE wishes SET wish = ? WHERE id = ?'),
  cheerNames: db.prepare('SELECT name, visitor_hash FROM cheers WHERE wish_id = ? ORDER BY id'),
  cheerCount: db.prepare('SELECT COUNT(*) AS n FROM cheers WHERE wish_id = ?'),
  insertCheer: db.prepare('INSERT INTO cheers (wish_id, name, visitor_hash, created_at) VALUES (?, ?, ?, ?)'),
};
