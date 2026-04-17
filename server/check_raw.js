const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkRaw() {
  // 查询所有有数据的地区
  const query = `
    SELECT c.region, h.herb_name
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    ORDER BY c.region
  `;

  const result = await pool.query(query);

  let currentRegion = '';
  let count = 0;

  console.log('所有地区和药材：');
  console.log('='.repeat(100));

  for (const row of result.rows) {
    if (row.region !== currentRegion) {
      if (currentRegion !== '') {
        console.log(`  小计: ${count} 个\n`);
      }
      currentRegion = row.region;
      count = 0;
      console.log(`${currentRegion}:`);
    }
    if (row.herb_name) {
      console.log(`  - ${row.herb_name}`);
      count++;
    }
  }

  if (currentRegion !== '') {
    console.log(`  小计: ${count} 个\n`);
  }

  await pool.end();
}

checkRaw().catch(console.error);
