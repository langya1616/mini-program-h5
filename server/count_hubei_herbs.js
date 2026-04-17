const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function countHubeiHerbs() {
  const allQuery = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
    ORDER BY h.herb_name
  `;

  const allResult = await pool.query(allQuery);

  console.log('湖北省所有 herb_name（包含非药材名称和异常数据）：');
  console.log('='.repeat(80));
  allResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herb_name}`);
  });
  console.log(`\n总计: ${allResult.rows.length} 个\n`);

  const filteredQuery = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%未公布%'
      AND LENGTH(h.herb_name) > 1
    ORDER BY h.herb_name
  `;

  const filteredResult = await pool.query(filteredQuery);

  console.log('湖北省有效药材品种（过滤后）：');
  console.log('='.repeat(80));
  filteredResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herb_name}`);
  });
  console.log(`\n总计: ${filteredResult.rows.length} 个`);

  await pool.end();
}

countHubeiHerbs().catch(console.error);
