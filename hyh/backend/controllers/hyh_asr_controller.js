/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别控制器（上传音频，调用七牛 Qwen-Audio-3.0-ASR-Flash 返回文字）
 */
const hyh_asr_model = require('../models/hyh_asr_model');
const hyh_file_util = require('../utils/hyh_file');

const hyh_allowedMime = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
  'audio/webm',
  'audio/amr',
  'audio/flac'
];
const hyh_allowedExt = /\.(mp3|wav|m4a|aac|ogg|amr|flac|webm|mp4)$/i;
const hyh_maxSize = 20 * 1024 * 1024;

// GET /api/asr 语音识别服务信息
exports.hyh_getInfo = (hyh_req, hyh_res) => {
  hyh_res.json({
    code: 0,
    msg: '获取语音识别服务信息成功',
    data: {
      hyh_provider: '七牛云 Qwen-Audio-3.0-ASR-Flash',
      hyh_model: hyh_asr_model.hyh_getAsrModel(),
      hyh_api: '/api/asr',
      hyh_allowed_types: hyh_allowedMime,
      hyh_max_size_mb: hyh_maxSize / 1024 / 1024
    }
  });
};

// POST /api/asr/transcribe 上传音频并转写
exports.hyh_transcribe = async (hyh_req, hyh_res) => {
  const hyh_started = Date.now();
  try {
    const hyh_file = hyh_req.file;
    if (!hyh_file) {
      return hyh_res.json({ code: 1, msg: '请选择要识别的语音文件', data: null });
    }

    const hyh_typeOk =
      hyh_allowedMime.indexOf(hyh_file.mimetype) !== -1 || hyh_allowedExt.test(hyh_file.originalname);
    if (!hyh_typeOk) {
      return hyh_res.json({
        code: 1,
        msg: '不支持的音频格式，仅支持 MP3 / WAV / M4A / AAC / OGG / AMR / FLAC',
        data: null
      });
    }

    const hyh_audioName = hyh_file_util.hyh_fixFileName(hyh_file.originalname);

    console.log(
      '[hyh][ASR] 音频：' +
        hyh_audioName +
        '（' +
        Math.round(hyh_file.size / 1024) +
        ' KB），模型：' +
        hyh_asr_model.hyh_getAsrModel()
    );

    // 控制台输出发送给大模型的数据（音频二进制内容省略）
    console.log('[hyh][ASR] ===== 发送给大模型的数据 =====');
    console.log(
      JSON.stringify(
        {
          model: hyh_asr_model.hyh_getAsrModel(),
          file: {
            name: hyh_audioName,
            type: hyh_file.mimetype,
            size: hyh_file.size
          }
        },
        null,
        2
      )
    );

    let hyh_result;
    let hyh_usedModel = hyh_asr_model.hyh_getAsrModel();
    try {
      hyh_result = await hyh_asr_model.hyh_asrTranscribe(hyh_file, {});
    } catch (hyh_primaryError) {
      console.warn('[hyh][ASR] 七牛转写不可用，切换硅基流动备用模型：' + hyh_primaryError.message);
      hyh_result = await hyh_asr_model.hyh_asrTranscribeSiliconFlow(hyh_file);
      hyh_usedModel = hyh_asr_model.hyh_getFallbackModel();
    }

    // 控制台输出接收自大模型的数据
    console.log('[hyh][ASR] ===== 接收自大模型的数据 =====');
    console.log(JSON.stringify(hyh_result, null, 2));

    const hyh_text = String(hyh_result.text || '').trim();
    if (!hyh_text) {
      return hyh_res.json({ code: 1, msg: '未能识别出语音内容，请换一段清晰的音频试试', data: null });
    }

    hyh_res.json({
      code: 0,
      msg: '语音识别成功',
      data: {
        hyh_text: hyh_text,
        hyh_model: hyh_usedModel,
        hyh_usage: hyh_result.usage || null,
        hyh_cost_ms: Date.now() - hyh_started,
        hyh_audio: {
          hyh_name: hyh_audioName,
          hyh_size: hyh_file.size,
          hyh_type: hyh_file.mimetype
        }
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 语音识别失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '语音识别失败：' + hyh_error.message,
      data: null
    });
  }
};
