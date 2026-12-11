/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页相关接口路由（挂载于 /api）
 */
const express = require('express');
const hyh_index_controller = require('../controllers/hyh_index_controller');

const hyh_router = express.Router();

// 服务健康检查
hyh_router.get('/health', hyh_index_controller.hyh_getHealth);

module.exports = hyh_router;
