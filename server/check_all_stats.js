const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkAllCombinations() {
  // 统计所有地区的药材品种数
  const query = `
    SELECT 
      c.region,
      COUNT(DISTINCT CASE WHEN h.herb_name IS NOT NULL AND h.herb_name != '' THEN h.herb_name END) as count
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    GROUP BY c.region
    ORDER BY count DESC
  `;

  const result = await pool.query(query);

  console.log('各地区药材品种数统计：');
  console.log('='.repeat(60));
  
  for (const row of result.rows) {
    console.log(`${row.region}: ${row.count} 个`);
  }

  // 查找接近 38 个的地区
  console.log('\n接近 38 个的地区：');
  const near38 = result.rows.filter(row => Math.abs(row.count - 38) <= 5);
  
  for (const row of near38) {
    console.log(`${row.region}: ${row.count} 个（与 38 的差值：${Math.abs(row.count - 38)}）`);
  }

  // 检查是否可能是指某个特定条件的统计
  console.log('\n其他可能的统计：');
  
  // 检查是否有 38 个企业的地区
  const companyQuery = `
    SELECT 
      c.region,
      COUNT(DISTINCT c.id) as company_count
    FROM xianxian_companies c
    WHERE c.region IS NOT NULL AND c.region != ''
    GROUP BY c.region
    ORDER BY company_count DESC
  `;
  
  const companyResult = await pool.query(companyQuery);
  const near38Companies = companyResult.rows.filter(row => Math.abs(row.company_count - 38) <= 5);
  
  for (const row of near38Companies) {
    console.log(`${row.region}: ${row.company_count} 家企业`);
  }

  await pool.end();
}

checkAllCombinations().catch(console.error);
