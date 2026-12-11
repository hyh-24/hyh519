/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接相关路由（挂载于 /api/db）
 */
const express = require('express');
const hyh_database_controller = require('../controllers/hyh_database_controller');

const hyh_router = express.Router();

// 获取默认连接信息
hyh_router.get('/defaults', hyh_database_controller.hyh_getDefaults);

// 测试数据库连接
hyh_router.post('/test', hyh_database_controller.hyh_testConnection);

module.exports = hyh_router;
