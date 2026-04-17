const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function testDifferentFilters() {
  const tests = [
    { name: '不过滤', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' ORDER BY h.herb_name` },
    { name: '过滤 NULL 和空', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != '' ORDER BY h.herb_name` },
    { name: '过滤未公布', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != '' AND h.herb_name NOT LIKE '%未公布%' ORDER BY h.herb_name` },
    { name: '过滤未公布 + 长度>1', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != '' AND h.herb_name NOT LIKE '%未公布%' AND LENGTH(h.herb_name) > 1 ORDER BY h.herb_name` },
    { name: '过滤未公布 + 长度>2', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != '' AND h.herb_name NOT LIKE '%未公布%' AND LENGTH(h.herb_name) >= 2 ORDER BY h.herb_name` },
    { name: '只过滤长度<2', query: `SELECT DISTINCT h.herb_name FROM xianxian_herbs h JOIN xianxian_companies c ON h.company_id = c.id WHERE c.region = '湖北' AND h.herb_name IS NOT NULL AND h.herb_name != '' AND LENGTH(h.herb_name) >= 2 ORDER BY h.herb_name` },
  ];

  for (const test of tests) {
    const result = await pool.query(test.query);
    console.log(`${test.name}: ${result.rows.length} 个`);
    if (result.rows.length >= 30) {
      result.rows.forEach((row, index) => {
        console.log(`  ${index + 1}. ${row.herb_name}`);
      });
    }
  }

  await pool.end();
}

testDifferentFilters().catch(console.error);
