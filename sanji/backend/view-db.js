// 数据库表与测试数据查看脚本
// 运行：node view-db.js
// 截屏终端窗口即可作为报告截图
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'data', 'zz.db'));

const tables = ['hyh_product', 'hyh_user', 'hyh_favorite', 'hyh_session'];

for (const table of tables) {
  console.log('\n' + '='.repeat(80));
  console.log(`表：${table}`);
  console.log('='.repeat(80));

  // 表结构
  const schema = db.prepare(`PRAGMA table_info(${table})`).all();
  console.log('\n【字段结构】');
  schema.forEach(col => {
    console.log(`  ${col.cid}. ${col.name} (${col.type})${col.notnull ? ' NOT NULL' : ''}${col.pk ? ' PRIMARY KEY' : ''}`);
  });

  // 全部数据
  const rows = db.prepare(`SELECT * FROM ${table}`).all();
  console.log(`\n【测试数据】共 ${rows.length} 条`);
  rows.forEach((row, i) => {
    console.log(`  ${i + 1}. ${JSON.stringify(row)}`);
  });
}

db.close();
console.log('\n' + '='.repeat(80));
console.log('数据库查看完毕');
