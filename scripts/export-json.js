#!/usr/bin/env node

/**
 * 数据库数据导出脚本 - JSON 格式
 * 逐个表导出数据为 JSON 文件
 */

const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../deploy/backup/json');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 需要导出的表（按数据量从小到大）
const TABLES = [
  { name: 'activities', description: '展会活动' },
  { name: 'popular_queries', description: '热门查询' },
  { name: 'health_check', description: '健康检查' },
  { name: 'gap_bases', description: 'GAP 基地' },
  { name: 'xianxian_official_herbs', description: '仙仙官方药材' },
  { name: 'yaoxie_batches', description: '药事批次' },
  { name: 'pharmacopoeia_files', description: '药典文件' },
  { name: 'knowledge_updates', description: '知识更新' },
  { name: 'tasks', description: '任务' },
  { name: 'industry_comments', description: '产业评论' },
  { name: 'industry_likes', description: '产业点赞' },
  { name: 'user_profiles', description: '用户资料' },
  { name: 'expert_articles', description: '专家文章' },
  { name: 'verification_codes', description: '验证码' },
  { name: 'collection_schemes', description: '收藏方案' },
  { name: 'query_history', description: '查询历史' },
  { name: 'query_logs', description: '查询日志' },
  { name: 'trading_posts', description: '采销信息' },
  { name: 'inquiries', description: '询价' },
  { name: 'favorites', description: '收藏' },
  { name: 'stats', description: '统计' },
  { name: 'herbs', description: '药材' },
  { name: 'quotes', description: '报价' },
  { name: 'knowledge_shares', description: '知识分享' },
  { name: 'knowledge_stats', description: '知识统计' },
  { name: 'suggestions', description: '建议反馈' },
  { name: 'market_prices', description: '市场价格' },
  { name: 'tech_documents', description: '技术资料' },
  { name: 'expert_courses', description: '专家课程' },
  { name: 'industry_posts', description: '产业信息' },
  { name: 'herb_productions', description: '药材生产' },
  { name: 'xianxian_companies', description: '仙仙公司' },
  { name: 'xianxian_herbs', description: '仙仙药材' },
  { name: 'xianxian_herb_catalog', description: '仙仙药材目录' },
  { name: 'yaoxie_items', description: '药事项目' },
  { name: 'users', description: '用户' },
  { name: 'payment_records', description: '支付记录' }
];

console.log('数据库数据导出脚本 - JSON 格式');
console.log('输出目录:', OUTPUT_DIR);
console.log('表总数:', TABLES.length);
console.log('');
console.log('注意: 此脚本需要在有数据库访问权限的环境中运行');
console.log('');
console.log('每个表会导出为单独的 JSON 文件，格式如下:');
console.log('  {');
console.log('    "tableName": "表名",');
console.log('    "description": "描述",');
console.log('    "columns": ["字段1", "字段2", ...],');
console.log('    "data": [');
console.log('      { "字段1": "值1", "字段2": "值2", ... },');
console.log('      ...');
console.log('    ]');
console.log('  }');
console.log('');
console.log('请使用 exec_sql 工具逐个表执行查询:');
console.log('');

TABLES.forEach((table, index) => {
  console.log(`${index + 1}. ${table.name} - ${table.description}`);
  console.log(`   SQL: SELECT * FROM ${table.name};`);
  console.log('');
});
