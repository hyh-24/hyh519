/* 生成后台数据库种子数据：node server/seed.js
   作者：黄煜涵 24002120519  2026-11 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'assets/js/products.js'), 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const catalog = sandbox.window.ZZ.catalog;

const products = catalog.map(function (p) {
  return {
    id: p.id,
    brand: p.brand || '',
    category: p.category || '',
    title: p.title || '',
    price: Number(p.price) || 0,
    orig: Number(p.orig) || 0,
    condition: p.condition || '',
    grade: p.grade || 'A',
    img: p.img || 'phone-pink.svg',
    capacity: p.capacity || '',
    battery: p.battery || '',
    chip: p.chip || '',
    screen: p.screen || '',
    network: p.network || '',
    version: p.version || '',
    source: p.source || '',
    promo: p.promo || '',
    tags: (p.tags || []).join(','),
    keywords: (p.keywords || []).join(','),
    inspect: (p.inspect || []).join('|'),
    shots: p.shots || 0,
    details: p.details || 0,
    views: p.views || '',
    wants: p.wants || 0,
    desc: p.desc || ''
  };
});

const users = [
  { phone: '13800000001', password: 'hyh123', nickname: '黄同学', role: 'user' },
  { phone: '13800000002', password: 'test123', nickname: '转转买家', role: 'user' },
  { phone: 'admin', password: 'admin123', nickname: '运营管理员', role: 'admin' }
];

const favorites = [
  { user_phone: '13800000001', product_id: 'ipad-2024-11' },
  { user_phone: '13800000001', product_id: 'iphone-13-256' },
  { user_phone: '13800000002', product_id: 'hermes-slipper' },
  { user_phone: '13800000002', product_id: 'camera-canon' }
];

fs.writeFileSync(path.join(__dirname, 'seed.json'), JSON.stringify({ products, users, favorites }, null, 2), 'utf8');
console.log('seed.json 已生成：商品 ' + products.length + ' 条，用户 ' + users.length + ' 条，收藏 ' + favorites.length + ' 条');
