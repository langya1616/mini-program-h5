const XLSX = require('xlsx');
const { Pool } = require('pg');

// 数据库连接配置
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function importGAPBases() {
  try {
    console.log('开始导入GAP基地数据...');

    // 读取Excel文件
    const workbook = XLSX.readFile('assets/全国GAP基地汇总2026.3.16.xlsx');
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`读取到 ${data.length} 行数据`);

    // 清空旧数据
    console.log('清空旧数据...');
    await pool.query('TRUNCATE TABLE gap_bases RESTART IDENTITY CASCADE');
    console.log('旧数据已清空');

    // 准备插入语句
    const insertQuery = `
      INSERT INTO gap_bases (
        company_name,
        herb_name,
        origin_or_batch,
        medicine_variety,
        supplier_name,
        base_area,
        base_address,
        inspection_result,
        notice_time,
        announce_time,
        inspection_bureau
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;

    let successCount = 0;
    let skipCount = 0;

    // 遍历数据并插入（跳过第一行标题）
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      try {
        // 映射字段（根据Excel的列名）
        const companyName = row['各省(市、自治区)符合新版GAP要求/通过符合性检查(延伸检查)基地结果汇总\n(按发布时间排序，截止2025年11月16日)'] || '';
        const herbName = row['__EMPTY'] || '';
        const originOrBatch = row['__EMPTY_1'] || '';
        const medicineVariety = row['__EMPTY_2'] || '';
        const supplierName = row['__EMPTY_3'] || '';
        const baseArea = row['__EMPTY_4'] || null;
        const baseAddress = row['__EMPTY_5'] || '';
        const inspectionResult = row['__EMPTY_6'] || '';
        const noticeTime = row['__EMPTY_7'] || '';
        const announceTime = row['__EMPTY_8'] || '';
        const inspectionBureau = row['__EMPTY_9'] || '';

        // 如果没有公司名和药材名，跳过该行
        if (!companyName && !herbName) {
          skipCount++;
          continue;
        }

        // 插入数据
        await pool.query(insertQuery, [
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
          inspectionBureau
        ]);

        successCount++;

        if (successCount % 100 === 0) {
          console.log(`已导入 ${successCount} 条数据...`);
        }
      } catch (error) {
        console.error(`第 ${i} 行插入失败:`, error.message);
        skipCount++;
      }
    }

    console.log('\n导入完成！');
    console.log(`成功导入: ${successCount} 条`);
    console.log(`跳过: ${skipCount} 条`);

    // 验证数据
    const countResult = await pool.query('SELECT COUNT(*) FROM gap_bases');
    console.log(`\n数据库中总共有 ${countResult.rows[0].count} 条GAP基地数据`);

    // 显示前5条数据
    const sampleData = await pool.query('SELECT * FROM gap_bases LIMIT 5');
    console.log('\n前5条数据示例:');
    console.log(JSON.stringify(sampleData.rows, null, 2));

  } catch (error) {
    console.error('导入失败:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// 执行导入
importGAPBases();
