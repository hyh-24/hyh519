/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服模型访问层（硅基流动 OpenAI 兼容接口）
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const hyh_service_model = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

// 调用硅基流动 /chat/completions 接口，返回原始响应 JSON
exports.hyh_serviceCompletion = async (hyh_messages, hyh_options) => {
  const hyh_config = hyh_options || {};
  const hyh_key = process.env.SILICONFLOW_API_KEY;
  if (!hyh_key) {
    throw new Error('未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const hyh_base = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');

  const hyh_response = await fetch(hyh_base + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + hyh_key,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: hyh_config.hyh_model || hyh_service_model,
      messages: hyh_messages,
      temperature: typeof hyh_config.hyh_temperature === 'number' ? hyh_config.hyh_temperature : 0.7,
      max_tokens: typeof hyh_config.hyh_max_tokens === 'number' ? hyh_config.hyh_max_tokens : 800,
      stream: false
    }),
    signal: AbortSignal.timeout(60000)
  });

  const hyh_result = await hyh_response.json().catch(() => ({}));

  if (!hyh_response.ok) {
    // 免费模型触发限流时给出友好提示
    if (hyh_response.status === 429) {
      throw new Error('当前咨询人数较多，模型请求已达上限，请稍后再试');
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

exports.hyh_getServiceModel = () => hyh_service_model;
