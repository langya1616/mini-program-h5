const XLSX = require('xlsx');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function importData() {
  console.log('=== 导入GAP基地数据 ===\n');

  // 读取Excel文件
  console.log('读取Excel文件...');
  const workbook = XLSX.readFile('/tmp/gap.xlsx');
  const worksheet = workbook.Sheets['全国公示清单'];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`总行数: ${jsonData.length}\n`);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 清空现有数据
    console.log('清空现有数据...');
    await client.query('DELETE FROM gap_bases');

    // 处理数据，处理合并单元格
    console.log('处理数据...');

    let currentCompanyName = '';
    let currentHerbName = '';
    let currentOriginOrBatch = '';
    let currentMedicineVariety = '';
    let currentSupplierName = '';
    let currentInspectionResult = '';
    let currentNoticeTime = '';
    let currentAnnounceTime = '';
    let currentInspectionBureau = '';

    let successCount = 0;
    let errorCount = 0;

    // 从第3行开始（索引2），跳过标题和列名
    for (let i = 2; i < jsonData.length; i++) {
      const row = jsonData[i];

      // 检查是否是有效的数据行
      if (!row || row.length === 0) {
        continue;
      }

      // 跳过最后一行（实际面积）
      if (i === jsonData.length - 1) {
        continue;
      }

      // 获取各个字段的值，如果当前行为空，则继承上一行的值
      const companyName = row[0] || currentCompanyName;
      const herbName = row[1] || currentHerbName;
      const originOrBatch = row[2] || currentOriginOrBatch;
      const medicineVariety = row[3] || currentMedicineVariety;
      const supplierName = row[4] || currentSupplierName;
      const baseArea = row[5] ? parseFloat(row[5]) : null;
      const baseAddress = row[6] || '';
      const inspectionResult = row[7] || currentInspectionResult;
      const noticeTime = row[8] || currentNoticeTime;
      const announceTime = row[9] || currentAnnounceTime;
      const inspectionBureau = row[10] || currentInspectionBureau;

      // 更新当前值
      if (row[0]) currentCompanyName = row[0];
      if (row[1]) currentHerbName = row[1];
      if (row[2]) currentOriginOrBatch = row[2];
      if (row[3]) currentMedicineVariety = row[3];
      if (row[4]) currentSupplierName = row[4];
      if (row[7]) currentInspectionResult = row[7];
      if (row[8]) currentNoticeTime = row[8];
      if (row[9]) currentAnnounceTime = row[9];
      if (row[10]) currentInspectionBureau = row[10];

      // 跳过空行（只包含继承值的新行不算）
      if (!herbName && !supplierName) {
        continue;
      }

      try {
        // 插入数据
        await client.query(
          `INSERT INTO gap_bases (
            company_name, herb_name, origin_or_batch, medicine_variety,
            supplier_name, base_area, base_address, inspection_result,
            notice_time, announce_time, inspection_bureau, sequence
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            companyName,
            herbName,
            originOrBatch,
            medicineVariety,
            supplierName,
            baseArea,
            baseAddress,
            inspectionResult,
            noticeTime,
            announceTime,
            inspectionBureau,
            i - 1
          ]
        );

        successCount++;

        if (successCount % 100 === 0) {
          console.log(`  已导入 ${successCount} 条数据...`);
        }

      } catch (error) {
        console.error(`  ❌ 导入第 ${i + 1} 行失败:`, error.message);
        errorCount++;
      }
    }

    await client.query('COMMIT');

    console.log('\n=== 导入完成 ===');
    console.log(`成功: ${successCount} 条`);
    console.log(`失败: ${errorCount} 条`);

    // 验证导入结果
    console.log('\n=== 验证导入结果 ===');
    const verifyResult = await client.query('SELECT COUNT(*) as count FROM gap_bases');
    console.log(`数据库中共有 ${verifyResult.rows[0].count} 条记录`);

    // 显示前5条记录
    const sampleResult = await client.query(`
      SELECT company_name, herb_name, supplier_name, base_area, base_address
      FROM gap_bases
      ORDER BY sequence
      LIMIT 5
    `);

    console.log('\n前5条记录：');
    console.log('='.repeat(100));
    sampleResult.rows.forEach((row, index) => {
      console.log(`${index + 1}. 药企: ${row.company_name}`);
      console.log(`   药材: ${row.herb_name}`);
      console.log(`   供应商: ${row.supplier_name}`);
      console.log(`   面积: ${row.base_area} 亩`);
      console.log(`   地址: ${row.base_address}`);
      console.log('');
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\n导入失败:', error);
    throw error;
  } finally {
    client.release();
  }

  await pool.end();
}

importData().catch(console.error);
