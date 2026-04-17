const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkDetail(region) {
  console.log(`${region} - 所有 herb_name（包含非药材名称）：`);
  console.log('='.repeat(80));

  const allQuery = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = $1
    ORDER BY h.herb_name
  `;
  const allResult = await pool.query(allQuery, [region]);

  allResult.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herb_name}`);
  });
  console.log(`\n总计: ${allResult.rows.length} 个\n`);

  await pool.end();
}

checkDetail('湖北省').catch(console.error);
