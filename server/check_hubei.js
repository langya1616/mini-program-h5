const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkHubei() {
  // 查询湖北省的企业和药材
  const query = `
    SELECT c.company_name, h.herb_name
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北'
    ORDER BY c.company_name
  `;

  const result = await pool.query(query);

  console.log('湖北省的企业和药材：');
  console.log('='.repeat(100));

  if (result.rows.length === 0) {
    console.log('没有找到湖北省的数据');
  }

  for (const row of result.rows) {
    console.log(`企业: ${row.company_name}`);
    console.log(`药材: ${row.herb_name || '(无)'}`);
    console.log();
  }

  await pool.end();
}

checkHubei().catch(console.error);
