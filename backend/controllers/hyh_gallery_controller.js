/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表控制器
 */
const hyh_gallery_model = require('../models/hyh_gallery_model');

// GET /api/gallery 获取图文列表
exports.hyh_getList = async (hyh_req, hyh_res) => {
  try {
    const hyh_list = await hyh_gallery_model.hyh_getGalleryList();

    hyh_res.json({
      code: 0,
      msg: '获取图文列表成功',
      data: {
        hyh_total: hyh_list.length,
        hyh_api: '/api/gallery',
        hyh_list: hyh_list
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 查询图文列表失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '获取图文列表失败：' + hyh_error.message,
      data: null
    });
  }
};
