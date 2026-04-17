const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function main() {
  console.log('=== 添加规格等级要求字段 ===\n');

  try {
    // 添加 spec_requirement 字段
    const alterTableSQL = `
      ALTER TABLE collection_schemes
      ADD COLUMN IF NOT EXISTS spec_requirement TEXT
    `;

    await pool.query(alterTableSQL);
    console.log('✓ 成功添加 spec_requirement 字段');

    // 验证字段是否添加成功
    const checkSQL = `
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'collection_schemes'
        AND column_name = 'spec_requirement'
    `;

    const result = await pool.query(checkSQL);
    if (result.rows.length > 0) {
      console.log('\n字段验证成功:');
      console.log(`  列名: ${result.rows[0].column_name}`);
      console.log(`  数据类型: ${result.rows[0].data_type}`);
    } else {
      console.log('\n✗ 字段未找到');
    }

  } catch (error) {
    console.error('✗ 操作失败:', error.message);
  } finally {
    await pool.end();
  }
}

main();
