const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkNullHerbs() {
  // 查询湖北省 herb_name 为 NULL 或空的企业
  const query = `
    SELECT c.company_name, c.other, c.remark
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北' AND (h.herb_name IS NULL OR h.herb_name = '')
    GROUP BY c.id, c.company_name, c.other, c.remark
    ORDER BY c.company_name
  `;

  const result = await pool.query(query);

  console.log('湖北省 herb_name 为 NULL 或空的企业：');
  console.log('='.repeat(100));
  
  for (const row of result.rows) {
    console.log(`企业: ${row.company_name}`);
    if (row.other) console.log(`  其他: ${row.other}`);
    if (row.remark) console.log(`  备注: ${row.remark}`);
    console.log();
  }

  console.log(`总计: ${result.rows.length} 家企业`);

  // 统计这些企业的 other 字段中是否包含药材信息
  console.log('\n检查 other 字段是否包含药材信息：');
  const companiesWithOther = result.rows.filter(row => row.other && row.other.trim() !== '');
  console.log(`有 other 信息的企业: ${companiesWithOther.length} 家`);
  
  companiesWithOther.forEach(row => {
    console.log(`  - ${row.company_name}: ${row.other}`);
  });

  await pool.end();
}

checkNullHerbs().catch(console.error);
