const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function createTable() {
  console.log('=== 创建GAP基地表 ===\n');

  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS gap_bases (
      id SERIAL PRIMARY KEY,
      company_name VARCHAR(500),          -- 被检查主体（药企）
      herb_name VARCHAR(200),             -- 中药材品种
      origin_or_batch VARCHAR(500),       -- 基原或批号
      medicine_variety VARCHAR(500),      -- 中药品种
      supplier_name VARCHAR(500),         -- 中药材生产企业/中药材供应商
      base_area NUMERIC,                  -- 基地面积 ( 亩 )
      base_address VARCHAR(2000),         -- 基地地址/年产量( 吨 )
      inspection_result VARCHAR(100),     -- 检查结果
      notice_time VARCHAR(200),           -- 公示时间
      announce_time VARCHAR(500),         -- 公布时间
      inspection_bureau VARCHAR(500),     -- 检查局/备注
      sequence INTEGER                    -- 序号（保持原始顺序）
    );
  `;

  try {
    await pool.query(createTableSQL);
    console.log('✅ GAP基地表创建成功！\n');

    // 创建索引
    console.log('创建索引...');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_gap_bases_herb_name ON gap_bases(herb_name)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_gap_bases_company_name ON gap_bases(company_name)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_gap_bases_supplier_name ON gap_bases(supplier_name)');
    console.log('✅ 索引创建成功！\n');

    // 查看表结构
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'gap_bases'
      ORDER BY ordinal_position
    `);

    console.log('表结构：');
    console.log('='.repeat(80));
    result.rows.forEach(row => {
      console.log(`${row.column_name.padEnd(30)} | ${row.data_type.padEnd(20)} | ${row.is_nullable}`);
    });

  } catch (error) {
    console.error('创建表失败:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

createTable().catch(console.error);
