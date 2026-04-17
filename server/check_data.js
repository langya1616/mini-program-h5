const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkData() {
  const query = `
    SELECT c.company_name, h.herb_name
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '甘肃省'
    ORDER BY c.company_name, h.herb_name
  `;

  const result = await pool.query(query);

  console.log('甘肃省原始数据（包含所有 herb_name）：');
  console.log('='.repeat(80));

  let count = 0;
  for (const row of result.rows) {
    console.log(`企业: ${row.company_name}`);
    console.log(`药材: ${row.herb_name || '(无)'}`);
    console.log('-'.repeat(80));
    count++;
  }

  console.log('\n总计:', count, '条记录');

  // 统计 herb_name 为 NULL 或空的记录
  const nullQuery = `
    SELECT COUNT(*) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '甘肃省' AND (h.herb_name IS NULL OR h.herb_name = '' OR h.herb_name = 'null')
  `;
  const nullResult = await pool.query(nullQuery);
  console.log('\nherb_name 为 NULL 或空的记录数:', nullResult.rows[0].count);

  await pool.end();
}

checkData().catch(console.error);
