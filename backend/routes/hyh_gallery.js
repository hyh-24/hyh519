/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表相关路由（挂载于 /api/gallery）
 */
const express = require('express');
const hyh_gallery_controller = require('../controllers/hyh_gallery_controller');

const hyh_router = express.Router();

// GET /api/gallery 全部图文（按发布时间倒序）
hyh_router.get('/', hyh_gallery_controller.hyh_getList);

module.exports = hyh_router;
