-- 转转项目 SQLite 建表脚本（可据此重建数据库）
-- 作者：黄煜涵 24002120519  2026-11

CREATE TABLE hyh_product (
  id         TEXT PRIMARY KEY,
  brand      TEXT NOT NULL,
  category   TEXT NOT NULL,
  title      TEXT NOT NULL,
  price      REAL NOT NULL,
  orig       REAL,
  condition  TEXT,
  grade      TEXT,
  img        TEXT,
  capacity   TEXT,
  battery    TEXT,
  chip       TEXT,
  screen     TEXT,
  network    TEXT,
  version    TEXT,
  source     TEXT,
  promo      TEXT,
  tags       TEXT,
  keywords   TEXT,
  inspect    TEXT,
  shots      INTEGER DEFAULT 0,
  details    INTEGER DEFAULT 0,
  views      TEXT,
  wants      INTEGER DEFAULT 0,
  desc       TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE hyh_user (
  phone      TEXT PRIMARY KEY,
  password   TEXT NOT NULL,
  salt       TEXT NOT NULL,
  nickname   TEXT,
  role       TEXT DEFAULT 'user',
  created_at TEXT NOT NULL
);

CREATE TABLE hyh_favorite (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_phone TEXT NOT NULL,
  product_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE hyh_session (
  token      TEXT PRIMARY KEY,
  phone      TEXT NOT NULL,
  created_at TEXT NOT NULL
);

