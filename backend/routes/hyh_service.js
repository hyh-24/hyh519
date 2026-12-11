/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服相关路由（挂载于 /api/service）
 */
const express = require('express');
const hyh_service_controller = require('../controllers/hyh_service_controller');

const hyh_router = express.Router();

// GET /api/service 获取在线客服服务信息
hyh_router.get('/', hyh_service_controller.hyh_getInfo);

// POST /api/service 发送客服咨询消息
hyh_router.post('/', hyh_service_controller.hyh_reply);

module.exports = hyh_router;
