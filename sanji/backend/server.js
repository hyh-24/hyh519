﻿/* ==========================================================
   转转 · 后端服务（路径 A：Node.js 原生 http + SQLite）
   作者：黄煜涵  学号：24002120519  时间：2026-11
   说明：零第三方依赖，数据库文件 server/data/zz.db，
        首次启动自动建表并写入 seed.json 种子数据。
   启动：node server/server.js   内部端口 3000，外部统一通过 8519 访问（Express 代理）
   ========================================================== */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.join(__dirname, '..');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'zz.db');
const PORT = process.env.PORT || 3000;

/* ---------------- 数据库初始化 ---------------- */
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_FILE);

db.exec(`
CREATE TABLE IF NOT EXISTS hyh_product (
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
CREATE TABLE IF NOT EXISTS hyh_user (
  phone      TEXT PRIMARY KEY,
  password   TEXT NOT NULL,
  salt       TEXT NOT NULL,
  nickname   TEXT,
  role       TEXT DEFAULT 'user',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS hyh_favorite (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_phone TEXT NOT NULL,
  product_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS hyh_session (
  token      TEXT PRIMARY KEY,
  phone      TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`);

function hyhHashPassword(pwd, salt) {
  return crypto.createHash('sha256').update(salt + ':' + pwd).digest('hex');
}

function seedDatabase() {
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'), 'utf8'));
  const count = db.prepare('SELECT COUNT(*) AS n FROM hyh_product').get().n;
  const userCount = db.prepare('SELECT COUNT(*) AS n FROM hyh_user').get().n;
  if (count >= seed.products.length && userCount > 0) return;

  // 数据不完整时重新初始化，避免出现只写入一半的数据
  db.exec('DELETE FROM hyh_product; DELETE FROM hyh_user; DELETE FROM hyh_favorite; DELETE FROM hyh_session;');
  const now = Date.now();

  const insertProduct = db.prepare(`
    INSERT INTO hyh_product (id,brand,category,title,price,orig,condition,grade,img,capacity,battery,
      chip,screen,network,version,source,promo,tags,keywords,inspect,shots,details,views,wants,desc,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  seed.products.forEach(function (p, i) {
    // 近 7 天分布上架时间，供仪表盘「近 7 天新增」图表使用
    const daysAgo = i % 7;
    const created = new Date(now - daysAgo * 86400000 - i * 3600000).toISOString();
    insertProduct.run(
      p.id, p.brand, p.category, p.title, p.price, p.orig, p.condition, p.grade, p.img,
      p.capacity, p.battery, p.chip, p.screen, p.network, p.version, p.source, p.promo,
      p.tags, p.keywords, p.inspect, p.shots, p.details, p.views, p.wants, p.desc, created
    );
  });

  const insertUser = db.prepare(
    'INSERT INTO hyh_user (phone,password,salt,nickname,role,created_at) VALUES (?,?,?,?,?,?)');
  seed.users.forEach(function (u, i) {
    const salt = crypto.randomBytes(6).toString('hex');
    insertUser.run(u.phone, hyhHashPassword(u.password, salt), salt, u.nickname, u.role,
      new Date(now - (i + 2) * 3600000).toISOString());
  });

  const insertFav = db.prepare(
    'INSERT INTO hyh_favorite (user_phone,product_id,created_at) VALUES (?,?,?)');
  seed.favorites.forEach(function (f, i) {
    insertFav.run(f.user_phone, f.product_id, new Date(now - i * 7200000).toISOString());
  });
  console.log('[db] 初始化完成：产品 %d 条 / 用户 %d 条 / 收藏 %d 条',
    seed.products.length, seed.users.length, seed.favorites.length);
}
seedDatabase();

/* ---------------- 工具函数 ---------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

function sendJson(res, httpStatus, body) {
  const text = JSON.stringify(body);
  res.writeHead(httpStatus, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  });
  res.end(text);
}

function ok(res, data, message) {
  sendJson(res, 200, { code: 0, message: message || 'ok', data: data === undefined ? null : data });
}

function fail(res, httpStatus, code, message) {
  sendJson(res, httpStatus, { code: code, message: message, data: null });
}

function readBody(req) {
  return new Promise(function (resolve) {
    let raw = '';
    req.on('data', function (c) { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', function () {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { resolve({}); }
    });
  });
}

function tokenOf(req) {
  const auth = req.headers['authorization'] || '';
  if (auth.indexOf('Bearer ') === 0) return auth.slice(7).trim();
  return req.headers['x-token'] || '';
}

function currentUser(req) {
  const token = tokenOf(req);
  if (!token) return null;
  const row = db.prepare(
    'SELECT s.token, u.phone, u.nickname, u.role FROM hyh_session s JOIN hyh_user u ON u.phone = s.phone WHERE s.token = ?'
  ).get(token);
  return row || null;
}

function requireUser(req, res) {
  const user = currentUser(req);
  if (!user) { fail(res, 401, 401, '未登录或登录已过期'); return null; }
  return user;
}

function requireAdmin(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== 'admin') { fail(res, 403, 403, '无管理权限'); return null; }
  return user;
}

function formatProduct(row) {
  if (!row) return null;
  const p = Object.assign({}, row);
  p.tags = p.tags ? String(p.tags).split(',').filter(Boolean) : [];
  p.keywords = p.keywords ? String(p.keywords).split(',').filter(Boolean) : [];
  p.inspect = p.inspect ? String(p.inspect).split('|').filter(Boolean) : [];
  return p;
}

/* ---------------- 接口实现 ---------------- */
function listProducts(query) {
  const page = Math.max(1, parseInt(query.get('page') || '1', 10));
  const size = Math.min(50, Math.max(1, parseInt(query.get('size') || '8', 10)));
  const keyword = (query.get('keyword') || '').trim();
  const category = (query.get('category') || '').trim();

  let where = [];
  let params = [];
  if (keyword) {
    const tokens = keyword.toLowerCase().split(/\s+/).filter(Boolean);
    tokens.forEach(function (t) {
      where.push('(LOWER(title) LIKE ? OR LOWER(keywords) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(category) LIKE ?)');
      const like = '%' + t + '%';
      params.push(like, like, like, like);
    });
  }
  if (category) { where.push('category = ?'); params.push(category); }
  const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';

  const total = db.prepare('SELECT COUNT(*) AS n FROM hyh_product' + whereSql).get(...params).n;
  const rows = db.prepare(
    'SELECT * FROM hyh_product' + whereSql + ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(...params, size, (page - 1) * size);

  return { list: rows.map(formatProduct), total: total, page: page, size: size };
}

function stats() {
  const byCategory = db.prepare(
    'SELECT category AS name, COUNT(*) AS value FROM hyh_product GROUP BY category ORDER BY value DESC'
  ).all();
  const total = db.prepare('SELECT COUNT(*) AS n FROM hyh_product').get().n;
  const users = db.prepare('SELECT COUNT(*) AS n FROM hyh_user').get().n;
  const favs = db.prepare('SELECT COUNT(*) AS n FROM hyh_favorite').get().n;
  const avg = db.prepare('SELECT ROUND(AVG(price),0) AS n FROM hyh_product').get().n;

  const recent = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000);
    const key = day.toISOString().slice(0, 10);
    const n = db.prepare('SELECT COUNT(*) AS n FROM hyh_product WHERE created_at LIKE ?').get(key + '%').n;
    recent.push({ date: key.slice(5), value: n });
  }
  return { totals: { products: total, users: users, favorites: favs, avgPrice: avg }, byCategory: byCategory, recent: recent };
}

async function handleApi(req, res, pathname, query) {
  const method = req.method;

  /* 列表接口 */
  if (pathname === '/api/products' && method === 'GET') {
    return ok(res, listProducts(query));
  }

  /* 搜索接口 */
  if (pathname === '/api/search' && method === 'GET') {
    const q = (query.get('keyword') || query.get('q') || '').trim();
    if (!q) return ok(res, { list: [], total: 0, page: 1, size: 8 });
    const data = listProducts(query);
    data.keyword = q;
    return ok(res, data);
  }

  /* 商品详情接口 */
  const detailMatch = pathname.match(/^\/api\/products\/([\w-]+)$/);
  if (detailMatch && method === 'GET') {
    const row = db.prepare('SELECT * FROM hyh_product WHERE id = ?').get(detailMatch[1]);
    if (!row) return fail(res, 404, 404, '商品不存在');
    return ok(res, formatProduct(row));
  }

  /* 注册 */
  if (pathname === '/api/register' && method === 'POST') {
    const body = await readBody(req);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    if (!/^1\d{10}$/.test(phone)) return fail(res, 400, 400, '手机号格式不正确');
    if (password.length < 6) return fail(res, 400, 400, '密码至少 6 位');
    if (db.prepare('SELECT 1 FROM hyh_user WHERE phone = ?').get(phone)) {
      return fail(res, 400, 400, '该手机号已注册');
    }
    const salt = crypto.randomBytes(6).toString('hex');
    db.prepare('INSERT INTO hyh_user (phone,password,salt,nickname,role,created_at) VALUES (?,?,?,?,?,?)')
      .run(phone, hyhHashPassword(password, salt), salt, '用户' + phone.slice(-4), 'user', new Date().toISOString());
    return ok(res, { phone: phone }, '注册成功');
  }

  /* 登录 */
  if (pathname === '/api/login' && method === 'POST') {
    const body = await readBody(req);
    const account = String(body.phone || '').trim();
    const password = String(body.password || '');
    const user = db.prepare('SELECT * FROM hyh_user WHERE phone = ?').get(account);
    if (!user || hyhHashPassword(password, user.salt) !== user.password) {
      return fail(res, 401, 401, '账号或密码错误');
    }
    const token = crypto.randomBytes(16).toString('hex');
    db.prepare('INSERT INTO hyh_session (token,phone,created_at) VALUES (?,?,?)')
      .run(token, user.phone, new Date().toISOString());
    return ok(res, { token: token, user: { phone: user.phone, nickname: user.nickname, role: user.role } }, '登录成功');
  }

  /* 退出登录 */
  if (pathname === '/api/logout' && method === 'POST') {
    const token = tokenOf(req);
    if (token) db.prepare('DELETE FROM hyh_session WHERE token = ?').run(token);
    return ok(res, null, '已退出');
  }

  /* 当前登录用户 */
  if (pathname === '/api/me' && method === 'GET') {
    const user = requireUser(req, res);
    if (!user) return;
    return ok(res, { phone: user.phone, nickname: user.nickname, role: user.role });
  }

  /* 我的收藏 */
  if (pathname === '/api/favorites' && method === 'GET') {
    const user = requireUser(req, res);
    if (!user) return;
    const rows = db.prepare(
      'SELECT p.* FROM hyh_favorite f JOIN hyh_product p ON p.id = f.product_id WHERE f.user_phone = ? ORDER BY f.created_at DESC'
    ).all(user.phone);
    return ok(res, { list: rows.map(formatProduct), total: rows.length });
  }

  if (pathname === '/api/favorites' && method === 'POST') {
    const user = requireUser(req, res);
    if (!user) return;
    const body = await readBody(req);
    const pid = String(body.productId || '');
    if (!db.prepare('SELECT 1 FROM hyh_product WHERE id = ?').get(pid)) return fail(res, 404, 404, '商品不存在');
    const exists = db.prepare('SELECT id FROM hyh_favorite WHERE user_phone = ? AND product_id = ?').get(user.phone, pid);
    if (exists) {
      db.prepare('DELETE FROM hyh_favorite WHERE id = ?').run(exists.id);
      return ok(res, { favorited: false }, '已取消收藏');
    }
    db.prepare('INSERT INTO hyh_favorite (user_phone,product_id,created_at) VALUES (?,?,?)')
      .run(user.phone, pid, new Date().toISOString());
    return ok(res, { favorited: true }, '收藏成功');
  }

  /* 仪表盘统计（需登录） */
  if (pathname === '/api/stats' && method === 'GET') {
    const user = requireUser(req, res);
    if (!user) return;
    return ok(res, stats());
  }

  /* 后台：数据库结构（表、字段、记录数、示例数据） */
  /* AI 导购：后端代理大模型，未配置 Key 时按规则降级（保证演示不报错） */
  if (pathname === '/api/ai/chat' && method === 'POST') {
    const body = await readBody(req);
    const prompt = String(body.prompt || '').slice(0, 300);
    const context = String(body.context || '').slice(0, 600);
    if (!prompt) return fail(res, 400, 400, '问题不能为空');
    const fallback = () => {
      const text = (prompt + ' ' + context).toLowerCase();
      const tips = [];
      if (/iphone|苹果|手机/.test(text)) tips.push('重点确认电池健康度是否 ≥85%、是否原装屏');
      if (/ipad|平板/.test(text)) tips.push('确认有无 ID 锁、屏幕是否存在白斑');
      if (/macbook|笔记本|电脑/.test(text)) tips.push('核对电池循环次数与键盘是否打油');
      if (/包|lv|gucci|奢侈品/.test(text)) tips.push('要求中检鉴定证书，核对五金与序列编码');
      if (!tips.length) tips.push('优先选择官方验商品，收货时录制完整开箱视频');
      return '建议：' + tips.join('；') + '。同价位可对比 3 条以上验货记录再决定。';
    };
    const key = process.env.AI_API_KEY || process.env.DEEPSEEK_API_KEY || '';
    const base = (process.env.AI_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, '');
    const model = process.env.AI_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    if (!key) {
      return ok(res, { reply: fallback(), model: 'local-fallback' }, '未配置 AI Key，返回本地建议');
    }
    try {
      const resp = await fetch(base + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: 'system', content: '你是转转二手平台导购助手，用中文回答，控制在 80 字内，给出购买建议与验货关注点。' },
            { role: 'user', content: (context ? '商品：' + context + '\n' : '') + prompt }
          ],
          temperature: 0.6,
          max_tokens: 300
        })
      });
      const data = await resp.json();
      const reply = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content : '';
      if (!reply) return ok(res, { reply: fallback(), model: 'local-fallback' }, '大模型未返回内容，已降级');
      return ok(res, { reply: reply.trim(), model: model }, 'AI 建议');
    } catch (e) {
      return ok(res, { reply: fallback(), model: 'local-fallback' }, 'AI 服务不可用，已降级');
    }
  }

  if (pathname === '/api/admin/schema' && method === 'GET') {
    if (!requireAdmin(req, res)) return;
    const tables = ['hyh_product', 'hyh_user', 'hyh_favorite', 'hyh_session'];
    const data = tables.map(function (name) {
      const cols = db.prepare('PRAGMA table_info(' + name + ')').all().map(function (c) {
        return c.name + ' ' + c.type + (c.pk ? ' PK' : '') + (c.notnull ? ' NOT NULL' : '');
      });
      const rows = db.prepare('SELECT COUNT(*) AS n FROM ' + name).get().n;
      const sample = db.prepare('SELECT * FROM ' + name + ' LIMIT 3').all();
      return { table: name, columns: cols, rows: rows, sample: sample };
    });
    return ok(res, { db: 'SQLite', file: 'server/data/zz.db', tables: data });
  }

  /* 后台：商品管理 */
  if (pathname === '/api/admin/products' && method === 'GET') {
    if (!requireAdmin(req, res)) return;
    return ok(res, listProducts(query));
  }

  if (pathname === '/api/admin/products' && method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    if (!b.id || !b.title) return fail(res, 400, 400, 'id 与标题必填');
    if (db.prepare('SELECT 1 FROM hyh_product WHERE id = ?').get(b.id)) return fail(res, 400, 400, 'id 已存在');
    db.prepare(`INSERT INTO hyh_product (id,brand,category,title,price,orig,condition,grade,img,capacity,
      battery,chip,screen,network,version,source,promo,tags,keywords,inspect,shots,details,views,wants,desc,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      b.id, b.brand || '', b.category || '', b.title, Number(b.price) || 0, Number(b.orig) || 0,
      b.condition || '', b.grade || 'A', b.img || 'phone-pink.svg', b.capacity || '', b.battery || '',
      b.chip || '', b.screen || '', b.network || '', b.version || '', b.source || '', b.promo || '',
      Array.isArray(b.tags) ? b.tags.join(',') : (b.tags || ''),
      Array.isArray(b.keywords) ? b.keywords.join(',') : (b.keywords || ''),
      b.inspect || '', 0, 0, b.views || '0', Number(b.wants) || 0, b.desc || '',
      new Date().toISOString());
    return ok(res, formatProduct(db.prepare('SELECT * FROM hyh_product WHERE id = ?').get(b.id)), '新增成功');
  }

  const adminEdit = pathname.match(/^\/api\/admin\/products\/([\w-]+)$/);
  if (adminEdit && method === 'PUT') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    const row = db.prepare('SELECT * FROM hyh_product WHERE id = ?').get(adminEdit[1]);
    if (!row) return fail(res, 404, 404, '商品不存在');
    db.prepare(`UPDATE hyh_product SET brand=?,category=?,title=?,price=?,orig=?,condition=?,grade=?,
      capacity=?,promo=?,tags=?,keywords=?,desc=? WHERE id=?`).run(
      b.brand !== undefined ? b.brand : row.brand,
      b.category !== undefined ? b.category : row.category,
      b.title !== undefined ? b.title : row.title,
      b.price !== undefined ? Number(b.price) : row.price,
      b.orig !== undefined ? Number(b.orig) : row.orig,
      b.condition !== undefined ? b.condition : row.condition,
      b.grade !== undefined ? b.grade : row.grade,
      b.capacity !== undefined ? b.capacity : row.capacity,
      b.promo !== undefined ? b.promo : row.promo,
      b.tags !== undefined ? (Array.isArray(b.tags) ? b.tags.join(',') : b.tags) : row.tags,
      b.keywords !== undefined ? (Array.isArray(b.keywords) ? b.keywords.join(',') : b.keywords) : row.keywords,
      b.desc !== undefined ? b.desc : row.desc,
      adminEdit[1]);
    return ok(res, formatProduct(db.prepare('SELECT * FROM hyh_product WHERE id = ?').get(adminEdit[1])), '更新成功');
  }

  if (adminEdit && method === 'DELETE') {
    if (!requireAdmin(req, res)) return;
    const r = db.prepare('DELETE FROM hyh_product WHERE id = ?').run(adminEdit[1]);
    if (!r.changes) return fail(res, 404, 404, '商品不存在');
    db.prepare('DELETE FROM hyh_favorite WHERE product_id = ?').run(adminEdit[1]);
    return ok(res, { deleted: adminEdit[1] }, '删除成功');
  }

  /* 后台：用户管理 */
  if (pathname === '/api/admin/users' && method === 'GET') {
    if (!requireAdmin(req, res)) return;
    const page = Math.max(1, parseInt(query.get('page') || '1', 10));
    const size = Math.min(50, Math.max(1, parseInt(query.get('size') || '6', 10)));
    const keyword = (query.get('keyword') || '').trim();
    const whereSql = keyword ? ' WHERE phone LIKE ? OR nickname LIKE ?' : '';
    const params = keyword ? ['%' + keyword + '%', '%' + keyword + '%'] : [];
    const total = db.prepare('SELECT COUNT(*) AS n FROM hyh_user' + whereSql).get(...params).n;
    const list = db.prepare(
      'SELECT phone,nickname,role,created_at FROM hyh_user' + whereSql + ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).all(...params, size, (page - 1) * size);
    return ok(res, { list: list, total: total, page: page, size: size });
  }

  /* 后台：新增用户（管理员手动创建） */
  if (pathname === '/api/admin/users' && method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    const phone = String(b.phone || '').trim();
    const password = String(b.password || '');
    const nickname = String(b.nickname || '').trim();
    const role = b.role === 'admin' ? 'admin' : 'user';
    if (!/^1\d{10}$/.test(phone)) return fail(res, 400, 400, '手机号格式不正确（11位）');
    if (password.length < 6) return fail(res, 400, 400, '密码至少 6 位');
    if (!nickname) return fail(res, 400, 400, '昵称不能为空');
    if (db.prepare('SELECT 1 FROM hyh_user WHERE phone = ?').get(phone)) {
      return fail(res, 400, 400, '该手机号已存在');
    }
    const salt = crypto.randomBytes(6).toString('hex');
    db.prepare('INSERT INTO hyh_user (phone,password,salt,nickname,role,created_at) VALUES (?,?,?,?,?,?)')
      .run(phone, hyhHashPassword(password, salt), salt, nickname, role, new Date().toISOString());
    return ok(res, { phone: phone, nickname: nickname, role: role }, '新增用户成功');
  }

  const userDel = pathname.match(/^\/api\/admin\/users\/([\w@.]+)$/);
  if (userDel && method === 'DELETE') {
    if (!requireAdmin(req, res)) return;
    const r = db.prepare('DELETE FROM hyh_user WHERE phone = ?').run(userDel[1]);
    if (!r.changes) return fail(res, 404, 404, '用户不存在');
    db.prepare('DELETE FROM hyh_session WHERE phone = ?').run(userDel[1]);
    db.prepare('DELETE FROM hyh_favorite WHERE user_phone = ?').run(userDel[1]);
    return ok(res, { deleted: userDel[1] }, '删除成功');
  }

  const userEdit = pathname.match(/^\/api\/admin\/users\/([\w@.]+)$/);
  if (userEdit && method === 'PUT') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    const nickname = String(b.nickname || '').trim();
    if (!nickname) return fail(res, 400, 400, '昵称不能为空');
    const role = b.role === 'admin' ? 'admin' : 'user';
    const r = db.prepare('UPDATE hyh_user SET nickname = ?, role = ? WHERE phone = ?')
      .run(nickname, role, userEdit[1]);
    if (!r.changes) return fail(res, 404, 404, '用户不存在');
    const row = db.prepare('SELECT phone,nickname,role,created_at FROM hyh_user WHERE phone = ?').get(userEdit[1]);
    return ok(res, row, '保存成功');
  }

  /* 后台：收藏（订单）管理 */
  if (pathname === '/api/admin/favorites' && method === 'GET') {
    if (!requireAdmin(req, res)) return;
    const page = Math.max(1, parseInt(query.get('page') || '1', 10));
    const size = Math.min(50, Math.max(1, parseInt(query.get('size') || '6', 10)));
    const keyword = (query.get('keyword') || '').trim();
    const whereSql = keyword ? ' WHERE f.user_phone LIKE ? OR f.product_id LIKE ?' : '';
    const params = keyword ? ['%' + keyword + '%', '%' + keyword + '%'] : [];
    const total = db.prepare('SELECT COUNT(*) AS n FROM hyh_favorite f' + whereSql).get(...params).n;
    const list = db.prepare(
      'SELECT f.id, f.user_phone, f.product_id, f.created_at, p.title, p.price FROM hyh_favorite f ' +
      'LEFT JOIN hyh_product p ON p.id = f.product_id' + whereSql.replace('f.', 'f.') +
      ' ORDER BY f.created_at DESC LIMIT ? OFFSET ?'
    ).all(...params, size, (page - 1) * size);
    return ok(res, { list: list, total: total, page: page, size: size });
  }

  /* 后台：新增收藏（管理员手动为某用户添加收藏） */
  if (pathname === '/api/admin/favorites' && method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    const userPhone = String(b.user_phone || '').trim();
    const productId = String(b.product_id || '').trim();
    if (!db.prepare('SELECT 1 FROM hyh_user WHERE phone = ?').get(userPhone)) {
      return fail(res, 404, 404, '用户不存在：' + userPhone);
    }
    if (!db.prepare('SELECT 1 FROM hyh_product WHERE id = ?').get(productId)) {
      return fail(res, 404, 404, '商品不存在：' + productId);
    }
    const exists = db.prepare('SELECT id FROM hyh_favorite WHERE user_phone = ? AND product_id = ?')
      .get(userPhone, productId);
    if (exists) return fail(res, 400, 400, '该用户已收藏过此商品');
    const r = db.prepare('INSERT INTO hyh_favorite (user_phone,product_id,created_at) VALUES (?,?,?)')
      .run(userPhone, productId, new Date().toISOString());
    return ok(res, { id: r.lastInsertRowid, user_phone: userPhone, product_id: productId }, '新增收藏成功');
  }

  const favDel = pathname.match(/^\/api\/admin\/favorites\/(\d+)$/);
  if (favDel && method === 'DELETE') {
    if (!requireAdmin(req, res)) return;
    const r = db.prepare('DELETE FROM hyh_favorite WHERE id = ?').run(Number(favDel[1]));
    if (!r.changes) return fail(res, 404, 404, '记录不存在');
    return ok(res, { deleted: Number(favDel[1]) }, '删除成功');
  }

  /* 后台：修改收藏（管理员修改收藏的商品或用户） */
  const favEdit = pathname.match(/^\/api\/admin\/favorites\/(\d+)$/);
  if (favEdit && method === 'PUT') {
    if (!requireAdmin(req, res)) return;
    const b = await readBody(req);
    const id = Number(favEdit[1]);
    const row = db.prepare('SELECT * FROM hyh_favorite WHERE id = ?').get(id);
    if (!row) return fail(res, 404, 404, '记录不存在');
    const productId = String(b.product_id || row.product_id).trim();
    const userPhone = String(b.user_phone || row.user_phone).trim();
    if (!db.prepare('SELECT 1 FROM hyh_user WHERE phone = ?').get(userPhone)) {
      return fail(res, 404, 404, '用户不存在：' + userPhone);
    }
    if (!db.prepare('SELECT 1 FROM hyh_product WHERE id = ?').get(productId)) {
      return fail(res, 404, 404, '商品不存在：' + productId);
    }
    db.prepare('UPDATE hyh_favorite SET user_phone = ?, product_id = ? WHERE id = ?')
      .run(userPhone, productId, id);
    return ok(res, { id: id, user_phone: userPhone, product_id: productId }, '修改收藏成功');
  }

  /* 后台：用户详情（按手机号查完整信息） */
  const userDetail = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
  if (userDetail && method === 'GET') {
    if (!requireAdmin(req, res)) return;
    const phone = decodeURIComponent(userDetail[1]);
    const user = db.prepare('SELECT * FROM hyh_user WHERE phone = ?').get(phone);
    if (!user) return fail(res, 404, 404, '用户不存在：' + phone);
    const favCount = db.prepare('SELECT COUNT(*) AS n FROM hyh_favorite WHERE user_phone = ?').get(phone).n;
    return ok(res, Object.assign({}, user, { fav_count: favCount }));
  }

  return fail(res, 404, 404, '接口不存在：' + pathname);
}

/* ---------------- 静态资源 ---------------- */
function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.join(FRONTEND_DIR, path.normalize(rel).replace(/^(\.\.[\\/])+/, ''));
  if (!file.startsWith(FRONTEND_DIR)) return fail(res, 403, 403, '禁止访问');
  fs.readFile(file, function (err, buf) {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>404</h1><p>页面不存在：' + rel + '</p>');
    }
    const ext = path.extname(file).toLowerCase();
    const noCache = ['.html', '.css', '.js', '.txt', '.md'].indexOf(ext) > -1;
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': noCache ? 'no-store' : 'public, max-age=3600'
    });
    res.end(buf);
  });
}

/* ---------------- 启动 ---------------- */
const server = http.createServer(async function (req, res) {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    });
    return res.end();
  }

  if (pathname.indexOf('/api/') === 0) {
    try {
      await handleApi(req, res, pathname, url.searchParams);
    } catch (e) {
      console.error('[api]', e);
      fail(res, 500, 500, '服务器内部错误');
    }
    return;
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, function () {
  console.log('转转服务已启动：http://localhost:' + PORT);
  console.log('后台管理：http://localhost:' + PORT + '/admin.html');
});
