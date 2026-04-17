const { Pool } = require('pg');
const xlsx = require('xlsx');

// 数据库连接
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function createTable() {
  console.log('=== 创建饮片集采表 ===\n');

  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS collection_schemes (
      id SERIAL PRIMARY KEY,
      variety_seq VARCHAR(20), -- 品种序号
      year VARCHAR(20), -- 年份
      variety_name VARCHAR(200), -- 品种名称
      medical_code VARCHAR(50), -- 医保代码
      standard TEXT, -- 执行标准
      description TEXT, -- 性状描述
      spec_code VARCHAR(50), -- 品规编号
      spec VARCHAR(200), -- 规格
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  try {
    await pool.query(createTableSQL);
    console.log('✓ 饮片集采表创建成功');
  } catch (error) {
    console.error('✗ 创建表失败:', error.message);
    throw error;
  }
}

async function importData() {
  console.log('\n=== 导入饮片集采数据 ===\n');

  // 1. 读取Excel文件
  console.log('1. 读取Excel文件...');
  const workbook = xlsx.readFile('/tmp/collection_data.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // 2. 获取数据范围
  const range = xlsx.utils.decode_range(worksheet['!ref'] || 'A1');
  console.log(`   数据范围: A${range.s.r + 1} 到 ${xlsx.utils.encode_col(range.e.c)}${range.e.r + 1}`);

  // 3. 逐行解析数据（从第3行开始，即索引2）
  const data = [];
  let currentVariety = null;

  for (let row = 2; row <= range.e.r; row++) {
    // 获取单元格值
    const getCell = (col) => {
      const cell = worksheet[`${xlsx.utils.encode_col(col)}${row + 1}`];
      return cell ? cell.v : '';
    };

    const varietySeq = getCell(0); // 品种序号
    const year = getCell(1); // 年份
    const varietyName = getCell(2); // 品种名称
    const medicalCode = getCell(3); // 医保代码
    const standard = getCell(4); // 执行标准
    const description = getCell(5); // 性状描述
    const specCode = getCell(6); // 品规编号
    const spec = getCell(7); // 规格

    // 如果有品种名称，则更新当前品种信息
    if (varietyName && varietyName.trim()) {
      currentVariety = {
        varietySeq: varietySeq ? String(varietySeq).trim() : '',
        year: year ? String(year).trim() : '',
        varietyName: varietyName ? String(varietyName).trim() : '',
        medicalCode: medicalCode ? String(medicalCode).trim() : '',
        standard: standard ? String(standard).trim() : '',
        description: description ? String(description).trim() : '',
      };
    }

    // 如果有品规编号，则创建记录
    if (specCode && specCode.trim() && currentVariety) {
      data.push({
        ...currentVariety,
        specCode: String(specCode).trim(),
        spec: spec ? String(spec).trim() : '',
      });
    }
  }

  console.log(`   共解析 ${data.length} 条记录`);

  // 4. 清空旧数据
  console.log('\n2. 清空旧数据...');
  try {
    await pool.query('TRUNCATE TABLE collection_schemes CASCADE');
    console.log('✓ 旧数据已清空');
  } catch (error) {
    console.error('✗ 清空数据失败:', error.message);
  }

  // 5. 批量插入数据
  console.log('\n3. 批量插入数据...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const insertSQL = `
      INSERT INTO collection_schemes (
        variety_seq,
        year,
        variety_name,
        medical_code,
        standard,
        description,
        spec_code,
        spec
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      await client.query(insertSQL, [
        row.varietySeq,
        row.year,
        row.varietyName,
        row.medicalCode,
        row.standard,
        row.description,
        row.specCode,
        row.spec,
      ]);

      if ((i + 1) % 10 === 0) {
        console.log(`   进度: ${i + 1}/${data.length}`);
      }
    }

    await client.query('COMMIT');
    console.log(`✓ 成功插入 ${data.length} 条记录`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('✗ 插入数据失败:', error.message);
    throw error;
  } finally {
    client.release();
  }

  // 6. 验证数据
  console.log('\n4. 验证数据...');
  const result = await pool.query('SELECT COUNT(*) as count FROM collection_schemes');
  console.log(`   数据库中共有 ${result.rows[0].count} 条记录`);

  // 显示统计信息
  const stats = await pool.query(`
    SELECT
      year,
      COUNT(DISTINCT variety_name) as varieties,
      COUNT(*) as specs
    FROM collection_schemes
    GROUP BY year
    ORDER BY year
  `);

  console.log('\n   年份统计:');
  stats.rows.forEach(row => {
    console.log(`     ${row.year}: ${row.varieties} 种品种, ${row.specs} 个规格`);
  });

  // 显示部分样本数据
  const samples = await pool.query(`
    SELECT variety_name, spec, year
    FROM collection_schemes
    ORDER BY id
    LIMIT 10
  `);

  console.log('\n   样本数据:');
  samples.rows.forEach(row => {
    console.log(`     ${row.variety_name} - ${row.spec} (${row.year})`);
  });
}

async function main() {
  try {
    await createTable();
    await importData();
    console.log('\n✓ 导入完成');
  } catch (error) {
    console.error('\n✗ 导入失败:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
