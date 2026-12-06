/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库上传文件落盘工具（保存到 backend/uploads/kb）
 */
const path = require('path');
const fs = require('fs');

const hyh_uploadDir = path.join(__dirname, '..', 'uploads', 'kb');

// 确保上传目录存在
function hyh_ensureDir() {
  if (!fs.existsSync(hyh_uploadDir)) {
    fs.mkdirSync(hyh_uploadDir, { recursive: true });
  }
  return hyh_uploadDir;
}

// 保存文件，返回服务器文件名
function hyh_saveFile(hyh_buffer, hyh_ext) {
  hyh_ensureDir();
  const hyh_storeName =
    Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.' + String(hyh_ext || 'txt').toLowerCase();
  fs.writeFileSync(path.join(hyh_uploadDir, hyh_storeName), hyh_buffer);
  return hyh_storeName;
}

// 删除文件（不存在时忽略）
function hyh_removeFile(hyh_storeName) {
  if (!hyh_storeName) {
    return;
  }
  const hyh_target = path.join(hyh_uploadDir, path.basename(hyh_storeName));
  if (fs.existsSync(hyh_target)) {
    fs.unlinkSync(hyh_target);
  }
}

module.exports = {
  hyh_uploadDir: hyh_uploadDir,
  hyh_saveFile: hyh_saveFile,
  hyh_removeFile: hyh_removeFile
};
