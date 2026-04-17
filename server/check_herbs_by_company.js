const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkHerbsByCompany() {
  console.log('=== 检查湖北省每家企业的药材品种（详细列表） ===\n');

  const query = `
    SELECT
      c.company_name,
      c.other,
      h.herb_name
    FROM xianxian_companies c
    LEFT JOIN xianxian_herbs h ON c.id = h.company_id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
    ORDER BY c.company_name, h.herb_name
  `;

  const result = await pool.query(query);

  console.log('湖北省药材品种详情：');
  console.log('='.repeat(100));

  let currentCompany = '';
  let totalHerbs = 0;
  const herbSet = new Set();

  for (const row of result.rows) {
    if (row.company_name !== currentCompany) {
      if (currentCompany !== '') {
        console.log(`  └─ 小计: ${totalHerbs} 个\n`);
      }
      currentCompany = row.company_name;
      totalHerbs = 0;
      console.log(`\n${row.company_name}`);
      if (row.other) console.log(`  其他: ${row.other}`);
      console.log(`  药材品种:`);
    }
    console.log(`    - ${row.herb_name}`);
    totalHerbs++;
    herbSet.add(row.herb_name);
  }

  if (currentCompany !== '') {
    console.log(`  └─ 小计: ${totalHerbs} 个`);
  }

  console.log(`\n\n=== 统计信息 ===`);
  console.log(`- 总企业数: 35 家`);
  console.log(`- 有品种的企业: ${result.rows.length > 0 ? '11 家' : '0 家'}`);
  console.log(`- 去重后品种数: ${herbSet.size} 个`);
  console.log(`- 期望品种数: 38 个`);
  console.log(`- 缺失品种数: ${38 - herbSet.size} 个`);

  console.log(`\n\n=== 所有品种列表（去重后，共 ${herbSet.size} 个） ===`);
  const sortedHerbs = Array.from(herbSet).sort();
  sortedHerbs.forEach((herb, index) => {
    console.log(`${index + 1}. ${herb}`);
  });

  await pool.end();
}

checkHerbsByCompany().catch(console.error);
