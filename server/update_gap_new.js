const XLSX = require('xlsx');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

// Excel日期序列号转换为日期字符串（使用SheetJS内置方法）
function excelDateToString(excelDate) {
  if (!excelDate) return '';
  
  // 如果是数字类型（Excel日期序列号）
  const num = Number(excelDate);
  if (!Number.isNaN(num) && num > 40000 && num < 60000) {
    // 使用SheetJS的SSF解析器，正确处理Excel日期
    const XLSX = require('xlsx');
    const dateInfo = XLSX.SSF.parse_date_code(num);
    if (dateInfo) {
      return `${dateInfo.y}年${dateInfo.m}月${dateInfo.d}日`;
    }
  }
  
  // 如果已经是字符串，直接返回
  return String(excelDate).replace(/\n/g, ' ').trim();
}

async function updateData() {
  console.log('=== 更新GAP基地新增数据 ===\n');

  // 读取Excel文件
  console.log('读取Excel文件...');
  const workbook = XLSX.readFile('assets/全国GAP基地新增统计2026.3.26.xlsx');
  const worksheet = workbook.Sheets['Sheet1'];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`总行数: ${jsonData.length}\n`);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 先删除之前导入的记录（根据药企+药材匹配）
    console.log('删除之前导入的记录...');
    
    // 从Excel获取所有药企+药材组合
    const herbCompanyPairs = [];
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];
      if (row && row[0] && row[1]) {
        herbCompanyPairs.push({ company: row[0], herb: row[1] });
      }
    }
    
    console.log(`需要处理的记录数: ${herbCompanyPairs.length}`);
    
    // 删除匹配的旧记录
    let deletedCount = 0;
    for (const pair of herbCompanyPairs) {
      const deleteResult = await client.query(
        `DELETE FROM gap_bases 
         WHERE company_name = $1 AND herb_name = $2 
         AND (notice_time LIKE '%2026年%' OR notice_time LIKE '%3月%')`,
        [pair.company, pair.herb]
      );
      deletedCount += deleteResult.rowCount || 0;
    }
    console.log(`已删除 ${deletedCount} 条旧记录\n`);

    // 查询当前最大sequence值
    const maxSeqResult = await client.query('SELECT COALESCE(MAX(sequence), 0) as max_seq FROM gap_bases');
    let currentSequence = maxSeqResult.rows[0].max_seq;

    console.log(`当前最大序号: ${currentSequence}`);

    let successCount = 0;
    let errorCount = 0;

    // 从第2行开始（索引1），跳过标题行
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i];

      if (!row || row.length === 0) continue;

      const companyName = row[0] || '';           // 被检查主体（药企）
      const herbName = row[1] || '';              // 中药材品种
      const originOrBatch = row[2] || '';         // 基原或批号
      const medicineVariety = row[3] || '';       // 中药品种
      const supplierName = row[4] || '';          // 中药材生产企业/中药材供应商
      const baseArea = row[5] ? parseFloat(row[5]) : null;  // 基地面积 ( 亩 )
      const baseAddress = row[6] || '';           // 基地地址/年产量( 吨 )
      const inspectionResult = row[7] || '';      // 检查结果
      const noticeTime = excelDateToString(row[8]); // 公示时间
      const inspectionBureau = row[9] || '';      // 检查局/备注

      if (!companyName && !herbName && !supplierName) continue;

      try {
        currentSequence++;
        await client.query(
          `INSERT INTO gap_bases (
            company_name, herb_name, origin_or_batch, medicine_variety,
            supplier_name, base_area, base_address, inspection_result,
            notice_time, inspection_bureau, sequence
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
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
            inspectionBureau,
            currentSequence
          ]
        );

        successCount++;
        console.log(`  ✅ 导入: ${companyName} - ${herbName}`);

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

    // 显示新导入的记录
    const sampleResult = await client.query(`
      SELECT company_name, herb_name, supplier_name, base_area, notice_time
      FROM gap_bases
      WHERE company_name IN ('重庆医药集团九隆现代中药有限公司', '黑龙江德顺长中药饮片有限公司')
      ORDER BY sequence DESC
      LIMIT 5
    `);

    console.log('\n更新后的记录：');
    console.log('='.repeat(100));
    sampleResult.rows.forEach((row, index) => {
      console.log(`${index + 1}. 药企: ${row.company_name}`);
      console.log(`   药材: ${row.herb_name}`);
      console.log(`   供应商: ${row.supplier_name}`);
      console.log(`   面积: ${row.base_area} 亩`);
      console.log(`   公示时间: ${row.notice_time}`);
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

updateData().catch(console.error);
