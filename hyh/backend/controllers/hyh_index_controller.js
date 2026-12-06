/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页控制器
 */
const hyh_package = require('../package.json');

// GET /api/health 服务健康检查
exports.hyh_getHealth = (hyh_req, hyh_res) => {
  hyh_res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      hyh_service: hyh_package.name,
      hyh_version: hyh_package.version,
      hyh_port: 8519,
      hyh_time: new Date().toISOString()
    }
  });
};
