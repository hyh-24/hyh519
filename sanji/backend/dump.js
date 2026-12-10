const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const db = new DatabaseSync(path.join(__dirname, '..', 'server', 'data', 'zz.db'));
const out = path.join(__dirname, '..', 'docs');
if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });

const TABLES = ['hyh_product', 'hyh_user', 'hyh_favorite', 'hyh_session'];

function esc(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

let ddl = '-- 转转项目 SQLite 建表脚本（可据此重建数据库）\n-- 作者：黄煜涵 24002120519  2026-11\n\n';
let data = '-- 转转项目测试数据\n\n';

TABLES.forEach(function (t) {
  const sql = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?").get(t).sql;
  ddl += sql + ';\n\n';
  const rows = db.prepare('SELECT * FROM ' + t).all();
  rows.forEach(function (r) {
    const cols = Object.keys(r);
    data += 'INSERT INTO ' + t + ' (' + cols.join(', ') + ') VALUES (' +
      cols.map(function (c) { return esc(r[c]); }).join(', ') + ');\n';
  });
  data += '\n';
});

fs.writeFileSync(path.join(out, 'schema.sql'), ddl, 'utf8');
fs.writeFileSync(path.join(out, 'data.sql'), data, 'utf8');

/* 生成数据库文档中的表统计 */
const stat = TABLES.map(function (t) {
  const n = db.prepare('SELECT COUNT(*) AS n FROM ' + t).get().n;
  return t + ' ' + n;
}).join(' / ');
console.log('导出完成：schema.sql / data.sql；' + stat);
