/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库相关路由（挂载于 /api/kb）
 */
const express = require('express');
const multer = require('multer');

const hyh_kb_controller = require('../controllers/hyh_kb_controller');

const hyh_router = express.Router();

// 上传文件先放入内存，由控制器解析后落盘
const hyh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

// GET /api/kb 知识库概况与文件列表
hyh_router.get('/', hyh_kb_controller.hyh_getOverview);

// POST /api/kb/upload 上传并解析知识库文件（multipart/form-data，字段名 file）
hyh_router.post('/upload', function (hyh_req, hyh_res, hyh_next) {
  hyh_upload.single('file')(hyh_req, hyh_res, function (hyh_error) {
    if (hyh_error) {
      const hyh_msg =
        hyh_error.code === 'LIMIT_FILE_SIZE' ? '文件超过 20MB 大小限制' : hyh_error.message;
      return hyh_res.json({ code: 1, msg: '文件上传失败：' + hyh_msg, data: null });
    }
    hyh_next();
  });
}, hyh_kb_controller.hyh_upload);

// POST /api/kb/ask 基于知识库的问答
hyh_router.post('/ask', hyh_kb_controller.hyh_ask);

// GET /api/kb/:id/chunks 查看文件分段
hyh_router.get('/:id/chunks', hyh_kb_controller.hyh_getChunks);

// DELETE /api/kb/:id 删除知识库文件
hyh_router.delete('/:id', hyh_kb_controller.hyh_remove);

module.exports = hyh_router;
