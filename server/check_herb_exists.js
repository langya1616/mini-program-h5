const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function checkHerbExists() {
  console.log('=== 检查缺失品种是否存在 ===\n');

  const missingHerbs = [
    '白茅根', '陈皮', '青风藤', '五加皮', '灵芝', '茯苓',
    '葛根', '菝葜', '白芍', '大血藤', '白蔹', '射干',
    '柴胡', '天花粉', '白前'
  ];

  const selectedCompanyId = 271; // 建始县康泰药业连锁有限公司

  for (const herbName of missingHerbs) {
    // 检查该品种是否存在于指定企业
    const checkQuery = `
      SELECT COUNT(*) as count
      FROM xianxian_herbs
      WHERE company_id = $1 AND herb_name = $2
    `;

    const checkResult = await pool.query(checkQuery, [selectedCompanyId, herbName]);
    const count1 = checkResult.rows[0].count;

    // 检查该品种是否存在于湖北任何企业
    const checkAllQuery = `
      SELECT COUNT(*) as count
      FROM xianxian_herbs h
      JOIN xianxian_companies c ON h.company_id = c.id
      WHERE c.region = '湖北' AND h.herb_name = $1
    `;

    const checkAllResult = await pool.query(checkAllQuery, [herbName]);
    const count2 = checkAllResult.rows[0].count;

    console.log(`${herbName}:`);
    console.log(`  指定企业中: ${count1} 条`);
    console.log(`  湖北所有企业: ${count2} 条`);

    // 如果该品种存在于湖北任何企业，显示哪些企业
    if (count2 > 0) {
      const detailQuery = `
        SELECT c.company_name
        FROM xianxian_herbs h
        JOIN xianxian_companies c ON h.company_id = c.id
        WHERE c.region = '湖北' AND h.herb_name = $1
      `;
      const detailResult = await pool.query(detailQuery, [herbName]);
      console.log(`  存在于: ${detailResult.rows.map(r => r.company_name).join(', ')}`);
    }
  }

  await pool.end();
}

checkHerbExists().catch(console.error);
