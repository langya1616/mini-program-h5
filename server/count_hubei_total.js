const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function countAll() {
  // 统计所有 herb_name（不去重）
  const countQuery = `
    SELECT COUNT(*) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%未公布%'
      AND LENGTH(h.herb_name) > 1
  `;

  const countResult = await pool.query(countQuery);
  console.log('湖北省所有企业的药材品种总数（不去重）：', countResult.rows[0].count);

  // 统计去重后的品种数
  const distinctQuery = `
    SELECT COUNT(DISTINCT h.herb_name) as count
    FROM xianxian_herbs h
    JOIN xianxian_companies c ON h.company_id = c.id
    WHERE c.region = '湖北'
      AND h.herb_name IS NOT NULL
      AND h.herb_name != ''
      AND h.herb_name NOT LIKE '%未公布%'
      AND LENGTH(h.herb_name) > 1
  `;

  const distinctResult = await pool.query(distinctQuery);
  console.log('湖北省去重后的药材品种数：', distinctResult.rows[0].count);

  await pool.end();
}

countAll().catch(console.error);
