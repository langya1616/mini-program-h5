const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function analyzeCompanyHerbs() {
  // 检查湖北省每家企业的药材品种数量
  const query = `
    SELECT
      c.company_name,
      COUNT(DISTINCT h.herb_name) as herb_count,
      ARRAY_AGG(DISTINCT h.herb_name ORDER BY h.herb_name) as herbs
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北'
    GROUP BY c.id, c.company_name
    ORDER BY herb_count DESC, c.company_name
  `;

  const result = await pool.query(query);

  console.log('湖北省各企业药材品种统计：');
  console.log('='.repeat(100));

  let totalHerbs = 0;
  let companiesWithHerbs = 0;

  for (const row of result.rows) {
    if (row.herb_count > 0) {
      console.log(`\n${row.company_name}: ${row.herb_count} 个品种`);
      console.log(`  ${row.herbs.join(', ')}`);
      totalHerbs += row.herb_count;
      companiesWithHerbs++;
    }
  }

  console.log(`\n\n统计：`);
  console.log(`- 有药材品种的企业: ${companiesWithHerbs} 家`);
  console.log(`- 所有企业的药材品种总数（不去重）: ${totalHerbs} 个`);

  // 统计去重后的品种数
  const distinctQuery = `
    SELECT COUNT(DISTINCT h.herb_name) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
  `;
  const distinctResult = await pool.query(distinctQuery);
  console.log(`- 去重后的品种数: ${distinctResult.rows[0].count} 个`);

  await pool.end();
}

analyzeCompanyHerbs().catch(console.error);
