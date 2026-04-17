const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkAllHerbs() {
  console.log('=== 检查湖北省所有品种（包括异常数据） ===\n');

  const query = `
    SELECT h.herb_name as "herbName"
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
    ORDER BY h.herb_name
  `;

  const result = await pool.query(query);

  console.log(`总共 ${result.rows.length} 条记录：`);
  console.log('='.repeat(80));

  result.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herbName}`);
  });

  await pool.end();
}

checkAllHerbs().catch(console.error);
