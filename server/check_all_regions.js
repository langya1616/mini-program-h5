const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkAllRegions() {
  // 查询所有地区
  const regionsQuery = `SELECT DISTINCT region FROM xianxian_companies ORDER BY region`;
  const regionsResult = await pool.query(regionsQuery);

  console.log('各地区趁鲜切制药材品种统计：');
  console.log('='.repeat(100));

  for (const row of regionsResult.rows) {
    const region = row.region;

    // 查询该地区的所有 herb_name（不过滤）
    const allQuery = `
      SELECT DISTINCT h.herb_name
      FROM xianxian_herbs h
      JOIN xianxian_companies c ON h.company_id = c.id
      WHERE c.region = $1
      ORDER BY h.herb_name
    `;
    const allResult = await pool.query(allQuery, [region]);

    // 查询该地区的有效 herb_name（过滤非药材名称）
    const filteredQuery = `
      SELECT DISTINCT h.herb_name
      FROM xianxian_herbs h
      JOIN xianxian_companies c ON h.company_id = c.id
      WHERE c.region = $1
        AND h.herb_name IS NOT NULL
        AND h.herb_name != ''
        AND h.herb_name NOT LIKE '%公告%'
        AND h.herb_name NOT LIKE '%公示%'
        AND h.herb_name NOT LIKE '%未公布%'
        AND h.herb_name NOT LIKE '%名称已变更%'
        AND h.herb_name NOT LIKE '%注：%'
        AND h.herb_name NOT LIKE '%分公司%'
      ORDER BY h.herb_name
    `;
    const filteredResult = await pool.query(filteredQuery, [region]);

    console.log(`${region}: 总数=${allResult.rows.length}, 有效数=${filteredResult.rows.length}`);

    if (filteredResult.rows.length >= 30) {
      console.log('  药材列表:');
      filteredResult.rows.forEach((h, i) => {
        console.log(`    ${i+1}. ${h.herb_name}`);
      });
    }
    console.log();
  }

  await pool.end();
}

checkAllRegions().catch(console.error);
