const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function analyzeHubeiData() {
  console.log('=== 湖北省数据详细分析 ===\n');

  // 1. 统计湖北省的企业数量
  const companyCountQuery = `
    SELECT COUNT(*) as count
    FROM xianxian_companies
    WHERE region = '湖北'
  `;
  const companyCountResult = await pool.query(companyCountQuery);
  console.log(`1. 湖北省企业总数: ${companyCountResult.rows[0].count} 家`);

  // 2. 统计有 herb_name 的企业数量
  const companyWithHerbsQuery = `
    SELECT COUNT(DISTINCT c.id) as count
    FROM xianxian_companies c
    JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != ''
  `;
  const companyWithHerbsResult = await pool.query(companyWithHerbsQuery);
  console.log(`2. 有药材品种的企业: ${companyWithHerbsResult.rows[0].count} 家`);

  // 3. 统计 herb_name 为 NULL 或空的企业数量
  const companyWithoutHerbsQuery = `
    SELECT COUNT(DISTINCT c.id) as count
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北' AND (h.herb_name IS NULL OR h.herb_name = '')
  `;
  const companyWithoutHerbsResult = await pool.query(companyWithoutHerbsQuery);
  console.log(`3. 无药材品种的企业: ${companyWithoutHerbsResult.rows[0].count} 家`);

  // 4. 统计所有 herb_name 记录数（不去重）
  const allHerbsCountQuery = `
    SELECT COUNT(*) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
  `;
  const allHerbsCountResult = await pool.query(allHerbsCountQuery);
  console.log(`4. 所有 herb_name 记录数（不去重）: ${allHerbsCountResult.rows[0].count} 条`);

  // 5. 统计去重后的 herb_name 数量（不过滤）
  const distinctHerbsQuery = `
    SELECT COUNT(DISTINCT h.herb_name) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
  `;
  const distinctHerbsResult = await pool.query(distinctHerbsQuery);
  console.log(`5. 去重后的 herb_name 数量（不过滤）: ${distinctHerbsResult.rows[0].count} 个`);

  // 6. 列出所有 herb_name（不过滤）
  const allHerbsQuery = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
    ORDER BY h.herb_name
  `;
  const allHerbsResult = await pool.query(allHerbsQuery);

  console.log('\n6. 所有 herb_name 列表（不过滤）:');
  console.log('='.repeat(80));
  allHerbsResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herb_name}`);
  });

  // 7. 列出无药材品种的企业
  const companiesWithoutHerbsQuery = `
    SELECT DISTINCT c.company_name, c.other, c.remark
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北' AND (h.herb_name IS NULL OR h.herb_name = '')
    ORDER BY c.company_name
  `;
  const companiesWithoutHerbsResult = await pool.query(companiesWithoutHerbsQuery);

  console.log(`\n7. 无药材品种的企业（共 ${companiesWithoutHerbsResult.rows.length} 家）:`);
  console.log('='.repeat(100));
  companiesWithoutHerbsResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.company_name}`);
    if (row.other) console.log(`   其他: ${row.other}`);
    if (row.remark) console.log(`   备注: ${row.remark}`);
  });

  await pool.end();
}

analyzeHubeiData().catch(console.error);
