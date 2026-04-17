const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkOtherFields() {
  // 检查湖北省所有企业的 other 和 remark 字段
  const query = `
    SELECT company_name, other, remark
    FROM xianxian_companies
    WHERE region = '湖北'
    ORDER BY company_name
  `;

  const result = await pool.query(query);

  console.log('湖北省所有企业的 other 和 remark 字段：');
  console.log('='.repeat(100));

  let countWithOther = 0;
  let countWithRemark = 0;

  for (const row of result.rows) {
    const hasOther = row.other && row.other.trim() !== '';
    const hasRemark = row.remark && row.remark.trim() !== '';

    if (hasOther || hasRemark) {
      console.log(`\n企业: ${row.company_name}`);
      if (hasOther) {
        console.log(`  其他: ${row.other}`);
        countWithOther++;
      }
      if (hasRemark) {
        console.log(`  备注: ${row.remark}`);
        countWithRemark++;
      }
    }
  }

  console.log(`\n\n统计：`);
  console.log(`- 有 other 信息的企业: ${countWithOther} 家`);
  console.log(`- 有 remark 信息的企业: ${countWithRemark} 家`);

  await pool.end();
}

checkOtherFields().catch(console.error);
