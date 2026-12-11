/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服控制器（硅基流动大模型智能客服）
 */
const hyh_service_model = require('../models/hyh_service_model');

// 客服人设与答复规范
const hyh_service_prompt =
  '你是「黄煜涵课程项目」的在线客服小七，负责解答用户关于商品购买、订单查询、物流配送、退换货和售后服务的咨询。' +
  '请使用礼貌、简洁的中文回答；先回应用户情绪，再给出明确处理步骤；' +
  '如涉及具体订单或无法确认的信息，引导用户提供订单号，或联系人工客服（工作时间 9:00-21:00）。';

// GET /api/service 获取在线客服服务信息
exports.hyh_getInfo = (hyh_req, hyh_res) => {
  hyh_res.json({
    code: 0,
    msg: '获取在线客服服务信息成功',
    data: {
      hyh_provider: '硅基流动 SiliconFlow',
      hyh_model: hyh_service_model.hyh_getServiceModel(),
      hyh_api: '/api/service',
      hyh_work_time: '9:00-21:00',
      hyh_hotline: '400-000-0000（示例）'
    }
  });
};

// POST /api/service 发送客服咨询消息
exports.hyh_reply = async (hyh_req, hyh_res) => {
  try {
    const hyh_messages = hyh_req.body && hyh_req.body.messages;

    if (!Array.isArray(hyh_messages) || hyh_messages.length === 0) {
      return hyh_res.json({
        code: 1,
        msg: '请求参数 messages 不能为空',
        data: null
      });
    }

    // 仅保留 user / assistant 消息，最多最近 20 条，并统一注入客服人设
    const hyh_clean = hyh_messages
      .filter((hyh_item) => {
        return (
          hyh_item &&
          (hyh_item.role === 'user' || hyh_item.role === 'assistant') &&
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
        msg: 'messages 中没有有效的咨询内容',
        data: null
      });
    }

    const hyh_result = await hyh_service_model.hyh_serviceCompletion(
      [{ role: 'system', content: hyh_service_prompt }].concat(hyh_clean),
      {
        hyh_model: hyh_req.body.model,
        hyh_temperature: hyh_req.body.temperature,
        hyh_max_tokens: hyh_req.body.max_tokens
      }
    );

    const hyh_choice = hyh_result.choices && hyh_result.choices[0];
    const hyh_reply = hyh_choice && hyh_choice.message ? hyh_choice.message.content : '';

    hyh_res.json({
      code: 0,
      msg: '客服回复成功',
      data: {
        hyh_reply: hyh_reply,
        hyh_model: hyh_result.model || hyh_service_model.hyh_getServiceModel(),
        hyh_usage: hyh_result.usage || null
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 调用在线客服模型失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '客服回复失败：' + hyh_error.message,
      data: null
    });
  }
};
