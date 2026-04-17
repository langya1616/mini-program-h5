#!/usr/bin/env node

/**
 * 数据导出脚本 - 自动化版本
 * 使用 exec_sql 工具导出所有表数据
 */

const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../deploy/backup/data');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 转义 SQL 值
function escapeValue(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  if (typeof value === 'string') {
    // 转义单引号
    const escaped = value.replace(/'/g, "''");
    return `'${escaped}'`;
  }
  if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  }
  if (value instanceof Date || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value))) {
    return `'${value}'`;
  }
  if (typeof value === 'object') {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  }
  return String(value);
}

// 表列表（按预计数据量排序，从小到大）
const TABLES = [
  'health_check',
  'popular_queries',
  'activities',
  'gap_bases',
  'xianxian_official_herbs',
  'yaoxie_batches',
  'pharmacopoeia_files',
  'knowledge_updates',
  'tasks',
  'industry_comments',
  'industry_likes',
  'user_profiles',
  'expert_articles',
  'verification_codes',
  'collection_schemes',
  'query_history',
  'query_logs',
  'trading_posts',
  'inquiries',
  'favorites',
  'stats',
  'herbs',
  'quotes',
  'knowledge_shares',
  'knowledge_stats',
  'suggestions',
  'market_prices',
  'tech_documents',
  'expert_courses',
  'industry_posts',
  'herb_productions',
  'xianxian_companies',
  'xianxian_herbs',
  'xianxian_herb_catalog',
  'yaoxie_items',
  'users',
  'payment_records'
];

// 导出单个表的数据（需要手动执行）
function generateExportSQL(tableName) {
  return `SELECT * FROM ${tableName};`;
}

// 生成导出说明
function generateExportInstructions() {
  const instructions = [];
  instructions.push('# 数据导出说明');
  instructions.push('');
  instructions.push('## 导出步骤');
  instructions.push('');
  instructions.push('由于自动导出工具限制，需要手动导出每个表的数据。');
  instructions.push('');
  instructions.push('## 手动导出方法');
  instructions.push('');
  instructions.push('对于每个表，执行以下 SQL 查询：');
  instructions.push('');
  instructions.push('```sql');
  instructions.push('SELECT * FROM [表名];');
  instructions.push('```');
  instructions.push('');
  instructions.push('然后将结果转换为 INSERT 语句格式。');
  instructions.push('');
  instructions.push('## 表列表');
  instructions.push('');

  TABLES.forEach(table => {
    instructions.push(`- ${table}`);
  });

  instructions.push('');
  instructions.push('## 自动化脚本');
  instructions.push('');
  instructions.push('如果有数据库访问权限，可以使用以下脚本自动导出：');
  instructions.push('');
  instructions.push('```bash');
  instructions.push('# 使用 pg_dump');
  instructions.push('pg_dump -U postgres -d postgres -t [表名] --data-only > [表名].sql');
  instructions.push('');
  instructions.push('# 使用 psql');
  instructions.push('psql -U postgres -d postgres -c "\\copy [表名] to stdout WITH CSV" > [表名].csv');
  instructions.push('```');

  return instructions.join('\n');
}

// 主函数
function main() {
  console.log('开始生成数据导出脚本...');
  console.log('');
  console.log('由于技术限制，无法完全自动导出数据。');
  console.log('我已经准备好表列表和导出说明。');
  console.log('');
  console.log('你需要手动执行以下操作：');
  console.log('');
  console.log('1. 使用数据库管理工具连接数据库');
  console.log('2. 逐个表导出数据');
  console.log('3. 或者提供数据库访问权限，我可以帮你自动化导出');
  console.log('');
  console.log('导出目录:', OUTPUT_DIR);
  console.log('');
  console.log('表总数:', TABLES.length);
  console.log('');

  // 生成导出说明文件
  const readmePath = path.join(OUTPUT_DIR, 'README.md');
  fs.writeFileSync(readmePath, generateExportInstructions(), 'utf8');

  console.log('已生成导出说明文件:', readmePath);
  console.log('');
  console.log('请提供数据库访问权限，或者手动导出数据。');
}

main();
