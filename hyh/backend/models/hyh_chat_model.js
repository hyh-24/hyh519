/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型对话接口访问层（支持硅基流动 / 七牛云多平台热切换）
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// 各平台配置统一在此读取，切换平台只需改 .env
const hyh_providers = {
  siliconflow: {
    hyh_name: '硅基流动 SiliconFlow',
    hyh_base: (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, ''),
    hyh_key: process.env.SILICONFLOW_API_KEY || '',
    hyh_model: process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct'
  },
  qiniu: {
    hyh_name: '七牛云 Qiniu',
    hyh_base: (process.env.QINIU_CUSTOMER_SERVICE_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/+$/, ''),
    hyh_key: process.env.QINIU_CUSTOMER_SERVICE_API_KEY || '',
    hyh_model: process.env.QINIU_CUSTOMER_SERVICE_MODEL || 'qiniu/conatus-free'
  }
};

// 校验服务商 ID，非法时回退到 .env 中的 AI_PROVIDER 或硅基流动
function hyh_resolveProvider(hyh_provider) {
  if (hyh_provider && hyh_providers[hyh_provider]) {
    return hyh_provider;
  }
  const hyh_default = process.env.AI_PROVIDER;
  return hyh_default && hyh_providers[hyh_default] ? hyh_default : 'siliconflow';
}

// 调用所选平台的 /chat/completions 接口，返回原始响应 JSON
exports.hyh_chatCompletion = async (hyh_messages, hyh_options) => {
  const hyh_config = hyh_options || {};
  const hyh_providerId = hyh_resolveProvider(hyh_config.hyh_provider);
  const hyh_provider = hyh_providers[hyh_providerId];

  if (!hyh_provider.hyh_key) {
    throw new Error('未配置 ' + hyh_provider.hyh_name + ' 的 API Key，请在 backend/.env 中填写');
  }

  const hyh_response = await fetch(hyh_provider.hyh_base + '/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + hyh_provider.hyh_key,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: hyh_config.hyh_model || hyh_provider.hyh_model,
      messages: hyh_messages,
      temperature: typeof hyh_config.hyh_temperature === 'number' ? hyh_config.hyh_temperature : 0.7,
      max_tokens: typeof hyh_config.hyh_max_tokens === 'number' ? hyh_config.hyh_max_tokens : 1024,
      stream: false
    }),
    signal: AbortSignal.timeout(60000)
  });

  const hyh_result = await hyh_response.json().catch(() => ({}));

  if (!hyh_response.ok) {
    const hyh_message = hyh_result.message || hyh_result.msg || '大模型接口返回状态码 ' + hyh_response.status;
    throw new Error(hyh_message);
  }

  return hyh_result;
};

// 返回默认服务商 ID
exports.hyh_getDefaultProvider = () => hyh_resolveProvider('');

// 返回指定服务商的信息（含模型名）
exports.hyh_getProviderInfo = (hyh_provider) => {
  const hyh_providerId = hyh_resolveProvider(hyh_provider);
  const hyh_providerConfig = hyh_providers[hyh_providerId];
  return {
    hyh_id: hyh_providerId,
    hyh_name: hyh_providerConfig.hyh_name,
    hyh_model: hyh_providerConfig.hyh_model
  };
};

// 返回所有可切换的服务商列表
exports.hyh_getProviders = () =>
  Object.keys(hyh_providers).map((hyh_id) => ({
    hyh_id: hyh_id,
    hyh_name: hyh_providers[hyh_id].hyh_name,
    hyh_model: hyh_providers[hyh_id].hyh_model
  }));

exports.hyh_getDefaultModel = (hyh_provider) => hyh_providers[hyh_resolveProvider(hyh_provider)].hyh_model;
