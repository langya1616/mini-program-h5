const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkChuanniu() {
  console.log('=== 检查川牛膝 ===\n');

  // 查询湖北省所有包含"牛"的品种
  const query = `
    SELECT h.herb_name, LENGTH(h.herb_name) as length
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北' AND h.herb_name LIKE '%牛%'
  `;

  const result = await pool.query(query);

  console.log(`包含"牛"的品种：`);
  result.rows.forEach(row => {
    console.log(`- ${row.herb_name} (长度: ${row.length})`);
  });

  console.log('\n=== 模拟后端查询 ===\n');

  // 模拟后端的查询
  const serviceQuery = `
    SELECT DISTINCT h.herb_name as "herbName"
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = $1
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%未公布%'
      AND h.herb_name NOT LIKE '%公告%'
      AND h.herb_name NOT LIKE '%公示%'
      AND h.herb_name NOT LIKE '%名称已变更%'
      AND h.herb_name NOT LIKE '%分公司%'
      AND h.herb_name NOT LIKE '%注：%'
      AND LENGTH(h.herb_name) >= 2
    ORDER BY h.herb_name
  `;

  const serviceResult = await pool.query(serviceQuery, ['湖北']);

  console.log(`后端查询结果（过滤后）：`);
  console.log(`总共 ${serviceResult.rows.length} 个品种`);

  serviceResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herbName}`);
  });

  await pool.end();
}

checkChuanniu().catch(console.error);
