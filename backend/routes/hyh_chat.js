/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 聊天相关路由（挂载于 /api/chat）
 */
const express = require('express');
const hyh_chat_controller = require('../controllers/hyh_chat_controller');

const hyh_router = express.Router();

// GET /api/chat 获取 AI 聊天服务信息
hyh_router.get('/', hyh_chat_controller.hyh_getInfo);

// POST /api/chat 发送对话消息
hyh_router.post('/', hyh_chat_controller.hyh_chat);

module.exports = hyh_router;
