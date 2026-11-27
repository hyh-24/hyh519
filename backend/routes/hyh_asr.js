/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别路由（挂载于 /api/asr）
 */
const express = require('express');
const multer = require('multer');

const hyh_asr_controller = require('../controllers/hyh_asr_controller');

const hyh_router = express.Router();

// 音频放入内存，直接以 multipart 转发给七牛转写接口
const hyh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

// GET /api/asr 服务信息
hyh_router.get('/', hyh_asr_controller.hyh_getInfo);

// POST /api/asr/transcribe 上传音频并转写（multipart/form-data，字段名 audio）
hyh_router.post('/transcribe', function (hyh_req, hyh_res, hyh_next) {
  hyh_upload.single('audio')(hyh_req, hyh_res, function (hyh_error) {
    if (hyh_error) {
      const hyh_msg = hyh_error.code === 'LIMIT_FILE_SIZE' ? '音频超过 20MB 大小限制' : hyh_error.message;
      return hyh_res.json({ code: 1, msg: '音频上传失败：' + hyh_msg, data: null });
    }
    hyh_next();
  });
}, hyh_asr_controller.hyh_transcribe);

module.exports = hyh_router;
