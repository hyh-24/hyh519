/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 服务入口（端口 8519，静态托管 frontend + sanji，接口前缀 /api）
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const http = require('http');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const hyh_index_router = require('./routes/hyh_index');
const hyh_database_router = require('./routes/hyh_database');
const hyh_news_router = require('./routes/hyh_news');
const hyh_gallery_router = require('./routes/hyh_gallery');
const hyh_chat_router = require('./routes/hyh_chat');
const hyh_service_router = require('./routes/hyh_service');
const hyh_kb_router = require('./routes/hyh_kb');
const hyh_vision_router = require('./routes/hyh_vision');
const hyh_asr_router = require('./routes/hyh_asr');

const hyh_app = express();
const hyh_port = 8519;

// 开放全部跨域访问（仅用于课程作业）
hyh_app.use(cors());
hyh_app.use(express.json());
hyh_app.use(express.urlencoded({ extended: false }));

// 托管前端静态资源
hyh_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 托管 sanji 三级项目静态资源（通过 /sanji/ 路径访问）
hyh_app.use('/sanji', express.static(path.join(__dirname, '..', 'sanji', 'frontend')));

// sanji API 代理：将 sanji 接口请求转发到 3000 端口的 sanji 独立后端
const hyhSanjiApiPaths = ['/api/login', '/api/logout', '/api/products', '/api/detail', '/api/search', '/api/stats', '/api/admin/', '/api/favorites', '/api/me', '/api/register', '/api/ai/'];
hyh_app.use(function (req, res, next) {
  let matched = hyhSanjiApiPaths.some(function (p) { return req.path.indexOf(p) === 0; });
  if (!matched) return next();

  let proxyReq = http.request({
    hostname: 'localhost',
    port: 3000,
    path: req.url,
    method: req.method,
    headers: req.headers
  }, function (proxyRes) {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxyReq.on('error', function (e) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ code: 1, message: 'sanji 后端(3000)不可达: ' + e.message }));
  });
  if (req.body && Object.keys(req.body).length) {
    proxyReq.write(JSON.stringify(req.body));
  }
  proxyReq.end();
});

// 业务接口统一 /api 前缀
hyh_app.use('/api', hyh_index_router);
hyh_app.use('/api/db', hyh_database_router);
hyh_app.use('/api/news', hyh_news_router);
hyh_app.use('/api/gallery', hyh_gallery_router);
hyh_app.use('/api/chat', hyh_chat_router);
hyh_app.use('/api/service', hyh_service_router);
hyh_app.use('/api/kb', hyh_kb_router);
hyh_app.use('/api/vision', hyh_vision_router);
hyh_app.use('/api/asr', hyh_asr_router);

hyh_app.listen(hyh_port, () => {
  console.log(`[hyh] 服务已启动：http://localhost:${hyh_port}`);
  console.log(`[hyh] sanji 后台：http://localhost:${hyh_port}/sanji/admin.html`);
  console.log(`[hyh] 数据库目标：${process.env.DB_HOST || '未配置'} / ${process.env.DB_NAME || '未配置'}`);
});
