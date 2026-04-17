const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function main() {
  console.log('=== 检查数据库数据 ===\n');

  // 1. 查看所有年份
  const yearsResult = await pool.query(`
    SELECT DISTINCT year, COUNT(*) as count
    FROM collection_schemes
    GROUP BY year
    ORDER BY year
  `);

  console.log('1. 年份统计:');
  yearsResult.rows.forEach(row => {
    console.log(`   ${JSON.stringify(row.year)}: ${row.count} 条`);
  });

  // 2. 查看前5条数据
  const sampleResult = await pool.query(`
    SELECT id, year, variety_name, spec
    FROM collection_schemes
    ORDER BY id
    LIMIT 5
  `);

  console.log('\n2. 前5条数据:');
  sampleResult.rows.forEach(row => {
    console.log(`   id: ${row.id}, year: "${row.year}", variety: "${row.variety_name}", spec: "${row.spec}"`);
  });

  // 3. 测试查询
  console.log('\n3. 测试查询 (ILIKE 2024年):');
  const testResult1 = await pool.query(`
    SELECT COUNT(*) as count
    FROM collection_schemes
    WHERE year ILIKE '%2024年%'
  `);
  console.log(`   结果: ${testResult1.rows[0].count} 条`);

  console.log('\n4. 测试查询 (ILIKE 2024):');
  const testResult2 = await pool.query(`
    SELECT COUNT(*) as count
    FROM collection_schemes
    WHERE year ILIKE '%2024%'
  `);
  console.log(`   结果: ${testResult2.rows[0].count} 条`);

  console.log('\n5. 年份字段的长度和十六进制:');
  const hexResult = await pool.query(`
    SELECT year, LENGTH(year) as length, ENCODE(year::bytea, 'hex') as hex
    FROM collection_schemes
    GROUP BY year, LENGTH(year), ENCODE(year::bytea, 'hex')
    ORDER BY year
  `);
  hexResult.rows.forEach(row => {
    console.log(`   "${row.year}": length=${row.length}, hex=${row.hex}`);
  });

  await pool.end();
}

main().catch(console.error);
