const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function searchHerbs() {
  console.log('=== 搜索湖北省所有品种 ===\n');

  const query = `
    SELECT DISTINCT h.herb_name as "herbName", LENGTH(h.herb_name) as length
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
    ORDER BY h.herb_name
  `;

  const result = await pool.query(query);

  console.log(`总共 ${result.rows.length} 条记录：`);
  console.log('='.repeat(100));

  result.rows.forEach((row, index) => {
    console.log(`${index + 1}. "${row.herbName}" (长度: ${row.length})`);
  });

  console.log('\n\n=== 搜索包含"白茅"的品种 ===');
  const searchQuery = `
    SELECT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北' AND h.herb_name LIKE '%白茅%'
  `;
  const searchResult = await pool.query(searchQuery);
  searchResult.rows.forEach(row => console.log(`- ${row.herb_name}`));

  await pool.end();
}

searchHerbs().catch(console.error);
