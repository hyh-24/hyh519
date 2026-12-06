/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别模型访问层（七牛云 Qwen-Audio-3.0-ASR-Flash，OpenAI 兼容转写接口）
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const hyh_asr_model = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';
const hyh_asr_base = (process.env.QINIU_ASR_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/+$/, '');

// 调用七牛 /audio/transcriptions 接口，返回原始响应 JSON
exports.hyh_asrTranscribe = async (hyh_file, hyh_options) => {
  const hyh_key = process.env.QINIU_ASR_API_KEY || process.env.QINIU_CUSTOMER_SERVICE_API_KEY;
  if (!hyh_key) {
    throw new Error('未配置七牛 API Key，请在 backend/.env 中填写');
  }

  const hyh_config = hyh_options || {};
  const hyh_form = new FormData();
  hyh_form.append('file', new Blob([hyh_file.buffer], { type: hyh_file.mimetype }), hyh_file.originalname);
  hyh_form.append('model', hyh_config.hyh_model || hyh_asr_model);

  const hyh_response = await fetch(hyh_asr_base + '/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + hyh_key
    },
    body: hyh_form,
    // 音频转写耗时随文件时长增加，单独放宽超时时间
    signal: AbortSignal.timeout(120000)
  });

  const hyh_result = await hyh_response.json().catch(() => ({}));

  if (!hyh_response.ok) {
    if (hyh_response.status === 429) {
      throw new Error('当前识别请求较多，模型请求已达上限，请稍后再试');
    }
    const hyh_message =
      (hyh_result.error && hyh_result.error.message) ||
      hyh_result.message ||
      hyh_result.msg ||
      '七牛接口返回状态码 ' + hyh_response.status;
    throw new Error(hyh_message);
  }

  return hyh_result;
};

exports.hyh_getAsrModel = () => hyh_asr_model;

// 备用：硅基流动 SenseVoice 转写（七牛账号异常时自动兜底）
const hyh_sf_model = process.env.SILICONFLOW_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall';

exports.hyh_asrTranscribeSiliconFlow = async (hyh_file) => {
  const hyh_key = process.env.SILICONFLOW_API_KEY;
  if (!hyh_key) {
    throw new Error('未配置 SILICONFLOW_API_KEY，无法使用备用语音识别');
  }

  const hyh_base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const hyh_form = new FormData();
  hyh_form.append('file', new Blob([hyh_file.buffer], { type: hyh_file.mimetype }), hyh_file.originalname);
  hyh_form.append('model', hyh_sf_model);

  const hyh_response = await fetch(hyh_base + '/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + hyh_key
    },
    body: hyh_form,
    signal: AbortSignal.timeout(120000)
  });

  const hyh_result = await hyh_response.json().catch(() => ({}));

  if (!hyh_response.ok) {
    const hyh_message =
      (hyh_result.error && hyh_result.error.message) ||
      hyh_result.message ||
      hyh_result.msg ||
      '备用转写接口返回状态码 ' + hyh_response.status;
    throw new Error(hyh_message);
  }

  return hyh_result;
};

exports.hyh_getFallbackModel = () => hyh_sf_model;
