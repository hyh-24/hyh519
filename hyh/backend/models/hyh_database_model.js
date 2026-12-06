/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试的数据访问层
 */
const mysql = require('mysql2/promise');

// 使用指定账号密码尝试连接 MySQL，返回数据库版本号
exports.hyh_testConnection = async (hyh_config) => {
  const hyh_conn = await mysql.createConnection({
    host: hyh_config.hyh_host,
    user: hyh_config.hyh_user,
    password: hyh_config.hyh_password,
    connectTimeout: 5000
  });

  try {
    const [hyh_rows] = await hyh_conn.query('SELECT VERSION() AS hyh_version');
    return hyh_rows[0].hyh_version;
  } finally {
    await hyh_conn.end();
  }
};
