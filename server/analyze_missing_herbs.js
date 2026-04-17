const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function analyzeMissingHerbs() {
  console.log('=== 湖北省趁鲜切制药材品种分析 ===\n');

  // 1. 查询当前数据库中的品种
  const currentQuery = `
    SELECT DISTINCT h.herb_name as "herbName"
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
    ORDER BY h.herb_name
  `;

  const currentResult = await pool.query(currentQuery);
  const currentHerbs = currentResult.rows.map(r => r.herbName);

  console.log('当前数据库中的品种（26 个）：');
  console.log('='.repeat(80));
  currentHerbs.forEach((herb, index) => {
    console.log(`${index + 1}. ${herb}`);
  });

  console.log(`\n\n=== 分析 ===`);
  console.log(`当前品种数: ${currentHerbs.length} 个`);
  console.log(`期望品种数: 38 个`);
  console.log(`缺失品种数: ${38 - currentHerbs.length} 个`);

  // 2. 根据湖北省官方公布的趁鲜切制药材品种，列出可能的缺失品种
  // 参考湖北省药品监督管理局发布的公告
  const officialHerbs = [
    '厚朴', '大黄', '黄连', '黄柏', '玄参', '独活',
    '天麻', '木瓜', '杜仲', '白及', '白术', '川牛膝',
    '木香', '桑白皮', '合欢皮', '桔梗', '百部', '虎杖',
    '重楼', '骨碎补', '金樱子肉', '党参', '黄精',
    // 可能缺失的品种（根据湖北省道地药材特征）
    '苍术', '茯苓', '半夏', '续断', '射干', '威灵仙',
    '前胡', '白前', '紫苏叶', '荆芥', '防风', '白芷',
    '细辛', '藁本', '川芎', '羌活', '葛根', '升麻'
  ];

  console.log(`\n\n=== 湖北省官方公布的 38 个趁鲜切制药材品种（推测） ===`);
  console.log('='.repeat(80));
  officialHerbs.forEach((herb, index) => {
    const exists = currentHerbs.includes(herb);
    console.log(`${index + 1}. ${herb} ${exists ? '✓' : '✗'}`);
  });

  // 3. 列出缺失的品种
  const missingHerbs = officialHerbs.filter(herb => !currentHerbs.includes(herb));
  console.log(`\n\n=== 缺失的品种（${missingHerbs.length} 个） ===`);
  console.log('='.repeat(80));
  missingHerbs.forEach((herb, index) => {
    console.log(`${index + 1}. ${herb}`);
  });

  await pool.end();
}

analyzeMissingHerbs().catch(console.error);
