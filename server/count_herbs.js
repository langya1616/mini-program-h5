const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function countHerbs() {
  const filteredQuery = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '甘肃省'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%公告%'
      AND h.herb_name NOT LIKE '%公示%'
      AND h.herb_name NOT LIKE '%未公布%'
      AND h.herb_name NOT LIKE '%名称已变更%'
      AND h.herb_name NOT LIKE '%注：%'
    ORDER BY h.herb_name
  `;

  const filteredResult = await pool.query(filteredQuery);
  console.log('甘肃省有效药材品种（过滤后）：');
  filteredResult.rows.forEach((row, index) => {
    console.log((index + 1) + '. ' + row.herb_name);
  });
  console.log('\n总计: ' + filteredResult.rows.length + '个');

  await pool.end();
}

countHerbs().catch(console.error);
