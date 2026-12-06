/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图像识别路由（挂载于 /api/vision）
 */
const express = require('express');
const multer = require('multer');

const hyh_vision_controller = require('../controllers/hyh_vision_controller');

const hyh_router = express.Router();

// 图片放入内存，转 Base64 后直接发送给多模态模型
const hyh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// GET /api/vision 服务信息
hyh_router.get('/', hyh_vision_controller.hyh_getInfo);

// POST /api/vision/analyze 上传图片并识别（multipart/form-data，字段名 image）
hyh_router.post('/analyze', function (hyh_req, hyh_res, hyh_next) {
  hyh_upload.single('image')(hyh_req, hyh_res, function (hyh_error) {
    if (hyh_error) {
      const hyh_msg = hyh_error.code === 'LIMIT_FILE_SIZE' ? '图片超过 10MB 大小限制' : hyh_error.message;
      return hyh_res.json({ code: 1, msg: '图片上传失败：' + hyh_msg, data: null });
    }
    hyh_next();
  });
}, hyh_vision_controller.hyh_analyze);

module.exports = hyh_router;
