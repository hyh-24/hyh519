/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图像识别控制器（上传图片，调用多模态大模型返回图片描述）
 */
const hyh_vision_model = require('../models/hyh_vision_model');
const hyh_file_util = require('../utils/hyh_file');

const hyh_allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const hyh_maxSize = 10 * 1024 * 1024;
const hyh_defaultPrompt =
  '请用中文详细描述这张图片：包括主要对象、场景、动作、颜色与构图；如果图片中包含文字，请原样列出文字内容。';

// GET /api/vision 图像识别服务信息
exports.hyh_getInfo = (hyh_req, hyh_res) => {
  hyh_res.json({
    code: 0,
    msg: '获取图像识别服务信息成功',
    data: {
      hyh_provider: '硅基流动 SiliconFlow',
      hyh_model: hyh_vision_model.hyh_getVisionModel(),
      hyh_api: '/api/vision',
      hyh_allowed_types: hyh_allowedMime,
      hyh_max_size_mb: hyh_maxSize / 1024 / 1024
    }
  });
};

// POST /api/vision/analyze 上传图片并识别
exports.hyh_analyze = async (hyh_req, hyh_res) => {
  const hyh_started = Date.now();
  try {
    const hyh_file = hyh_req.file;
    if (!hyh_file) {
      return hyh_res.json({ code: 1, msg: '请选择要识别的图片', data: null });
    }

    if (hyh_allowedMime.indexOf(hyh_file.mimetype) === -1) {
      return hyh_res.json({
        code: 1,
        msg: '不支持的图片格式，仅支持 JPG / PNG / WEBP / GIF',
        data: null
      });
    }

    const hyh_prompt = String((hyh_req.body && hyh_req.body.prompt) || '').trim().slice(0, 500) || hyh_defaultPrompt;
    const hyh_imageName = hyh_file_util.hyh_fixFileName(hyh_file.originalname);
    const hyh_dataUrl = 'data:' + hyh_file.mimetype + ';base64,' + hyh_file.buffer.toString('base64');

    const hyh_messages = [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: hyh_dataUrl } },
          { type: 'text', text: hyh_prompt }
        ]
      }
    ];

    console.log(
      '[hyh][VISION] 图片：' +
        hyh_imageName +
        '（' +
        Math.round(hyh_file.size / 1024) +
        ' KB），识别指令：' +
        hyh_prompt
    );

    // 控制台输出发送给大模型的数据（Base64 图片内容省略，避免日志过长）
    console.log('[hyh][VISION] ===== 发送给大模型的数据 =====');
    console.log(
      JSON.stringify(
        {
          model: hyh_vision_model.hyh_getVisionModel(),
          messages: [
            {
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: '[Base64 图片数据，共 ' + hyh_dataUrl.length + ' 字符]' } },
                { type: 'text', text: hyh_prompt }
              ]
            }
          ]
        },
        null,
        2
      )
    );

    const hyh_result = await hyh_vision_model.hyh_visionCompletion(hyh_messages, {
      hyh_temperature: 0.3,
      hyh_max_tokens: 900
    });

    // 控制台输出接收自大模型的数据
    console.log('[hyh][VISION] ===== 接收自大模型的数据 =====');
    console.log(JSON.stringify(hyh_result, null, 2));

    const hyh_choice = hyh_result.choices && hyh_result.choices[0];
    const hyh_description =
      (hyh_choice && hyh_choice.message && hyh_choice.message.content) || '（模型未返回描述内容）';
    const hyh_cost = Date.now() - hyh_started;

    hyh_res.json({
      code: 0,
      msg: '图片识别成功',
      data: {
        hyh_description: hyh_description,
        hyh_model: hyh_result.model || hyh_vision_model.hyh_getVisionModel(),
        hyh_usage: hyh_result.usage || null,
        hyh_cost_ms: hyh_cost,
        hyh_image: {
          hyh_name: hyh_imageName,
          hyh_size: hyh_file.size,
          hyh_type: hyh_file.mimetype
        }
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 图像识别失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '图像识别失败：' + hyh_error.message,
      data: null
    });
  }
};
