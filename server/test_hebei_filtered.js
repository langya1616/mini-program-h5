const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function testHebeiFiltered() {
  // 尝试过滤掉可能的重复品种
  const query = `
    SELECT DISTINCT h.herb_name
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '河北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%未公布%'
      AND LENGTH(h.herb_name) >= 2
      AND h.herb_name NOT IN ('地黄北沙参', '白术板蓝根', '蒲公英苦地丁')
    ORDER BY h.herb_name
  `;

  const result = await pool.query(query);

  console.log('河北省药材品种（过滤掉包含其他品种名称的复合词）：');
  console.log('='.repeat(80));
  result.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.herb_name}`);
  });
  console.log(`\n总计: ${result.rows.length} 个`);

  // 列出被过滤掉的品种
  const filteredOut = ['地黄北沙参', '白术板蓝根', '蒲公英苦地丁'];
  console.log('\n被过滤掉的品种：');
  filteredOut.forEach(herb => console.log(`  - ${herb}`));

  await pool.end();
}

testHebeiFiltered().catch(console.error);
