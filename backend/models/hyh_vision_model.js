/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图像识别模型访问层（硅基流动 OpenAI 兼容视觉接口）
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const hyh_vision_model = process.env.SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct';

// 调用硅基流动 /chat/completions 多模态接口，返回原始响应 JSON
exports.hyh_visionCompletion = async (hyh_messages, hyh_options) => {
  const hyh_key = process.env.SILICONFLOW_API_KEY;
  if (!hyh_key) {
    throw new Error('未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const hyh_base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const hyh_config = hyh_options || {};

  const hyh_response = await fetch(hyh_base + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + hyh_key,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: hyh_config.hyh_model || hyh_vision_model,
      messages: hyh_messages,
      temperature: typeof hyh_config.hyh_temperature === 'number' ? hyh_config.hyh_temperature : 0.3,
      max_tokens: typeof hyh_config.hyh_max_tokens === 'number' ? hyh_config.hyh_max_tokens : 900,
      stream: false
    }),
    // 图片识别耗时略长，单独放宽超时时间
    signal: AbortSignal.timeout(90000)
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
      '硅基流动接口返回状态码 ' + hyh_response.status;
    throw new Error(hyh_message);
  }

  return hyh_result;
};

exports.hyh_getVisionModel = () => hyh_vision_model;
