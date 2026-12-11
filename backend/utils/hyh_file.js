/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：上传文件通用工具（修正 multipart 中文文件名乱码）
 */

// 修正 multipart 文件名中文乱码（兼容 UTF-8 与 GBK）
exports.hyh_fixFileName = function (hyh_name) {
  const hyh_original = String(hyh_name || '');
  if (!/[\u0080-\u00ff]/.test(hyh_original)) {
    return hyh_original;
  }
  const hyh_raw = Buffer.from(hyh_original, 'latin1');
  const hyh_utf8 = hyh_raw.toString('utf8');
  if (!hyh_utf8.includes('\ufffd')) {
    return hyh_utf8;
  }
  try {
    const hyh_gbk = new TextDecoder('gbk').decode(hyh_raw);
    if (!hyh_gbk.includes('\ufffd')) {
      return hyh_gbk;
    }
  } catch (hyh_error) {
    // 忽略解码异常，返回原始文件名
  }
  return hyh_original;
};
