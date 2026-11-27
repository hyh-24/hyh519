/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 聊天控制器（校验消息并调用所选平台的大模型，支持硅基流动 / 七牛云切换）
 */
const hyh_chat_model = require('../models/hyh_chat_model');

const hyh_allow_roles = ['system', 'user', 'assistant'];

// GET /api/chat 获取 AI 聊天服务信息（含可切换的平台列表）
exports.hyh_getInfo = (hyh_req, hyh_res) => {
  const hyh_defaultProvider = hyh_chat_model.hyh_getDefaultProvider();
  const hyh_info = hyh_chat_model.hyh_getProviderInfo(hyh_defaultProvider);

  hyh_res.json({
    code: 0,
    msg: '获取 AI 聊天服务信息成功',
    data: {
      hyh_api: '/api/chat',
      hyh_provider: hyh_info.hyh_id,
      hyh_provider_name: hyh_info.hyh_name,
      hyh_model: hyh_info.hyh_model,
      hyh_providers: hyh_chat_model.hyh_getProviders()
    }
  });
};

// POST /api/chat 发送对话消息，返回 AI 回复
exports.hyh_chat = async (hyh_req, hyh_res) => {
  try {
    const hyh_body = hyh_req.body || {};
    const hyh_messages = hyh_body.messages;

    if (!Array.isArray(hyh_messages) || hyh_messages.length === 0) {
      return hyh_res.json({
        code: 1,
        msg: '请求参数 messages 不能为空',
        data: null
      });
    }

    // 过滤非法消息并按角色/内容规范化，最多保留最近 20 条上下文
    const hyh_clean = hyh_messages
      .filter((hyh_item) => {
        return (
          hyh_item &&
          hyh_allow_roles.indexOf(hyh_item.role) !== -1 &&
          typeof hyh_item.content === 'string' &&
          hyh_item.content.trim() !== ''
        );
      })
      .slice(-20)
      .map((hyh_item) => ({
        role: hyh_item.role,
        content: hyh_item.content.trim()
      }));

    if (hyh_clean.length === 0) {
      return hyh_res.json({
        code: 1,
        msg: 'messages 中没有有效的对话内容',
        data: null
      });
    }

    // 平台由前端下拉框传入，非法值自动回退默认平台
    const hyh_providerInfo = hyh_chat_model.hyh_getProviderInfo(hyh_body.hyh_provider);

    // 控制台输出发送给大模型的数据（用于课堂演示与调试）
    console.log(
      '[hyh][CHAT] 服务商：' + hyh_providerInfo.hyh_name + '，模型：' + hyh_providerInfo.hyh_model
    );
    console.log('[hyh][CHAT] ===== 发送给大模型的数据 =====');
    console.log(
      JSON.stringify(
        {
          provider: hyh_providerInfo.hyh_id,
          model: hyh_providerInfo.hyh_model,
          messages: hyh_clean
        },
        null,
        2
      )
    );

    const hyh_result = await hyh_chat_model.hyh_chatCompletion(hyh_clean, {
      hyh_provider: hyh_providerInfo.hyh_id,
      hyh_model: hyh_body.model,
      hyh_temperature: hyh_body.temperature,
      hyh_max_tokens: hyh_body.max_tokens
    });

    // 控制台输出接收自大模型的数据
    console.log('[hyh][CHAT] ===== 接收自大模型的数据 =====');
    console.log(JSON.stringify(hyh_result, null, 2));

    const hyh_choice = hyh_result.choices && hyh_result.choices[0];
    const hyh_reply = hyh_choice && hyh_choice.message ? hyh_choice.message.content : '';

    hyh_res.json({
      code: 0,
      msg: 'AI 回复成功',
      data: {
        hyh_reply: hyh_reply,
        hyh_provider: hyh_providerInfo.hyh_id,
        hyh_provider_name: hyh_providerInfo.hyh_name,
        hyh_model: hyh_result.model || hyh_providerInfo.hyh_model,
        hyh_usage: hyh_result.usage || null
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 调用大模型失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: 'AI 回复失败：' + hyh_error.message,
      data: null
    });
  }
};
