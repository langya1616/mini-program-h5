const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkMissingData() {
  console.log('=== 检查湖北省可能缺失的药材品种 ===\n');

  // 1. 检查湖北省所有企业，看看是否有其他字段包含药材信息
  const query = `
    SELECT
      c.company_name,
      c.other,
      c.remark,
      COUNT(h.id) as herb_count
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北'
    GROUP BY c.id, c.company_name, c.other, c.remark
    ORDER BY c.sequence
  `;

  const result = await pool.query(query);

  console.log('湖北省所有企业详情：');
  console.log('='.repeat(100));

  for (const row of result.rows) {
    console.log(`\n${row.company_name}`);
    console.log(`  药材数量: ${row.herb_count}`);
    if (row.other) console.log(`  其他: ${row.other}`);
    if (row.remark) console.log(`  备注: ${row.remark}`);
  }

  // 2. 检查湖北省 herb_name 为 NULL 的企业
  const nullQuery = `
    SELECT company_name, other, remark
    FROM xianxian_companies
    WHERE region = '湖北'
      AND id NOT IN (SELECT DISTINCT company_id FROM xianxian_herbs WHERE herb_name IS NOT NULL AND herb_name != '')
    ORDER BY company_name
  `;

  const nullResult = await pool.query(nullQuery);

  console.log(`\n\n湖北省 herb_name 为 NULL 的企业（共 ${nullResult.rows.length} 家）：`);
  console.log('='.repeat(100));

  for (const row of nullResult.rows) {
    console.log(`- ${row.company_name}`);
    if (row.other) console.log(`  其他: ${row.other}`);
    if (row.remark) console.log(`  备注: ${row.remark}`);
  }

  // 3. 假设湖北省应该有 38 个品种，计算缺失的数量
  const distinctQuery = `
    SELECT COUNT(DISTINCT h.herb_name) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
  `;

  const distinctResult = await pool.query(distinctQuery);
  const currentCount = distinctResult.rows[0].count;
  const expectedCount = 38;
  const missingCount = expectedCount - currentCount;

  console.log(`\n\n品种数量统计：`);
  console.log(`- 当前品种数: ${currentCount} 个`);
  console.log(`- 期望品种数: ${expectedCount} 个`);
  console.log(`- 缺失品种数: ${missingCount} 个`);

  await pool.end();
}

checkMissingData().catch(console.error);
