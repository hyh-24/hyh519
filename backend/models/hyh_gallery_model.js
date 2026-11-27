/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表的数据访问层
 */
const hyh_pool = require('../config/hyh_db');

// 按发布时间倒序查询全部图文
exports.hyh_getGalleryList = async () => {
  const [hyh_rows] = await hyh_pool.query(
    `SELECT
       hyh_id,
       hyh_title,
       hyh_desc,
       hyh_img,
       DATE_FORMAT(hyh_publish_time, '%Y-%m-%d %H:%i') AS hyh_publish_time
     FROM hyh_gallery
     ORDER BY hyh_publish_time DESC, hyh_id DESC`
  );

  return hyh_rows;
};
