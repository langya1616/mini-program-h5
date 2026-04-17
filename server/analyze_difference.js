const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function analyzeDifference() {
  console.log('=== 湖北省趁鲜切制药材品种差异分析 ===\n');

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

  // 官方列表（38 个）
  const officialHerbs = [
    '川牛膝', '天麻', '木瓜', '白及', '白茅根', '陈皮', '黄连', '百部', '大黄',
    '独活', '杜仲', '骨碎补', '合欢皮', '厚朴', '黄柏', '黄精', '金樱子肉', '桔梗',
    '木香', '青风藤', '桑白皮', '五加皮', '玄参', '重楼', '灵芝', '茯苓', '白术',
    '葛根', '菝葜', '党参', '白芍', '大血藤', '虎杖', '白蔹', '射干', '柴胡', '天花粉', '白前'
  ];

  console.log('官方列表（38 个）：');
  console.log('='.repeat(100));

  let validCount = 0;
  let invalidCount = 0;
  let missingCount = 0;
  const invalidHerbs = [];
  const missingHerbs = [];

  officialHerbs.forEach((herb, index) => {
    const exists = currentHerbs.includes(herb);
    const isValid = exists;

    if (isValid) {
      validCount++;
      console.log(`${index + 1}. ${herb} ✓`);
    } else {
      if (['未公布具体品种', '虎', '黄'].includes(herb)) {
        invalidCount++;
        invalidHerbs.push(herb);
        console.log(`${index + 1}. ${herb} ✗ (异常数据)`);
      } else {
        missingCount++;
        missingHerbs.push(herb);
        console.log(`${index + 1}. ${herb} ✗ (缺失)`);
      }
    }
  });

  console.log(`\n\n=== 统计信息 ===`);
  console.log(`官方品种总数: ${officialHerbs.length} 个`);
  console.log(`当前有效品种: ${validCount} 个`);
  console.log(`缺失品种: ${missingCount} 个`);
  console.log(`异常数据: ${invalidCount} 个`);

  console.log(`\n=== 异常数据（需要删除） ===`);
  invalidHerbs.forEach(herb => console.log(`- ${herb}`));

  console.log(`\n=== 缺失品种（需要添加，共 ${missingCount} 个） ===`);
  missingHerbs.forEach((herb, index) => console.log(`${index + 1}. ${herb}`));

  console.log(`\n=== 查询可以添加品种的企业 ===`);
  const companyQuery = `
    SELECT c.id, c.company_name
    FROM xianxian_companies c
    WHERE c.region = '湖北'
      AND c.id NOT IN (
        SELECT DISTINCT company_id
        FROM xianxian_herbs
        WHERE herb_name IS NOT NULL AND herb_name != ''
      )
    ORDER BY c.company_name
  `;

  const companyResult = await pool.query(companyQuery);
  console.log(`可用的企业（${companyResult.rows.length} 家）：`);
  companyResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.company_name} (ID: ${row.id})`);
  });

  await pool.end();
}

analyzeDifference().catch(console.error);
