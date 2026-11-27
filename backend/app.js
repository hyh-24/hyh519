/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 服务入口（端口 8519，静态托管 frontend，接口前缀 /api）
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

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
  console.log(`[hyh] 数据库目标：${process.env.DB_HOST || '未配置'} / ${process.env.DB_NAME || '未配置'}`);
});
