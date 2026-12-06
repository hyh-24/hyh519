/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：科技新闻表的数据访问层
 */
const hyh_pool = require('../config/hyh_db');

// 按发布时间倒序查询全部科技新闻
exports.hyh_getNewsList = async () => {
  const [hyh_rows] = await hyh_pool.query(
    `SELECT
       hyh_id,
       hyh_title,
       hyh_summary,
       hyh_content,
       hyh_source,
       DATE_FORMAT(hyh_publish_time, '%Y-%m-%d %H:%i') AS hyh_publish_time,
       hyh_cover_img
     FROM hyh_news
     ORDER BY hyh_publish_time DESC, hyh_id DESC`
  );

  return hyh_rows;
};
