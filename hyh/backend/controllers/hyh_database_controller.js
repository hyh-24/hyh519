/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接相关控制器
 */
const hyh_database_model = require('../models/hyh_database_model');

// GET /api/db/defaults 返回 .env 中的默认连接信息（用于页面预填）
exports.hyh_getDefaults = (hyh_req, hyh_res) => {
  hyh_res.json({
    code: 0,
    msg: '获取默认配置成功',
    data: {
      hyh_user: process.env.DB_USER || '',
      hyh_password: process.env.DB_PASSWORD || '',
      hyh_host: process.env.DB_HOST || ''
    }
  });
};

// POST /api/db/test 使用表单提交的用户名密码测试 MySQL 连接
exports.hyh_testConnection = async (hyh_req, hyh_res) => {
  const hyh_body = hyh_req.body || {};
  const hyh_user = (hyh_body.user || '').trim();
  const hyh_password = hyh_body.password === undefined ? '' : String(hyh_body.password);

  if (!hyh_user) {
    hyh_res.json({ code: 1, msg: '请输入用户名', data: null });
    return;
  }

  try {
    const hyh_version = await hyh_database_model.hyh_testConnection({
      hyh_host: process.env.DB_HOST || 'localhost',
      hyh_user: hyh_user,
      hyh_password: hyh_password
    });

    hyh_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        hyh_host: process.env.DB_HOST || 'localhost',
        hyh_version: hyh_version,
        hyh_time: new Date().toISOString()
      }
    });
  } catch (hyh_error) {
    hyh_res.json({
      code: 1,
      msg: '数据库连接失败：' + hyh_error.message,
      data: null
    });
  }
};
