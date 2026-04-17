const XLSX = require('xlsx');
const { Pool } = require('pg');

// 数据库连接配置
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

// 读取 Excel 文件
console.log('正在读取趁鲜切制 Excel 文件...');
const workbook = XLSX.readFile('/tmp/xianxian.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// 第一行是标题，第二行开始是数据
const dataRows = jsonData.slice(1);

console.log(`找到 ${dataRows.length} 条数据`);

// 导入数据
async function importData() {
  const client = await pool.connect();
  let successCount = 0;
  let errorCount = 0;

  try {
    await client.query('BEGIN');

    // 清空现有数据
    console.log('清空现有数据...');
    await client.query('DELETE FROM xianxian_herbs');
    await client.query('DELETE FROM xianxian_companies');

    let currentRegion = '';
    let currentPublishTime = '';

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];

      // 更新当前地区和公布时间
      if (row[0]) {
        currentRegion = row[0];
      }
      if (row[1]) {
        currentPublishTime = row[1];
      }

      // 如果没有企业名称，跳过
      if (!row[3]) {
        continue;
      }

      const companyName = row[3];
      const herbs = row[4] || '';
      const other = row[5] || '';
      const remark = row[6] || '';

      try {
        console.log(`正在导入：${companyName} (${i + 1}/${dataRows.length})`);

        // 1. 插入企业
        const companyResult = await client.query(
          `INSERT INTO xianxian_companies (region, publish_time, sequence, company_name, other, remark)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
          [currentRegion, currentPublishTime, i + 1, companyName, other, remark]
        );

        const companyId = companyResult.rows[0].id;

        // 2. 插入趁鲜切制药材
        if (herbs.trim()) {
          // 用顿号、逗号、空格等分隔符分割药材名称
          const herbList = herbs
            .split(/[,、，\s]+/)
            .map(h => h.trim())
            .filter(h => h);

          for (const herbName of herbList) {
            await client.query(
              `INSERT INTO xianxian_herbs (company_id, herb_name)
               VALUES ($1, $2)`,
              [companyId, herbName]
            );
          }
        }

        successCount++;
        console.log(`  ✅ 企业 "${companyName}" 导入成功，添加了 ${herbs.split(/[,、，\s]+/).filter(h => h.trim()).length} 个药材\n`);

      } catch (error) {
        console.error(`  ❌ 处理第 ${i + 2} 行时出错:`, error.message);
        errorCount++;
      }
    }

    await client.query('COMMIT');
    console.log('\n=== 导入完成 ===');
    console.log(`成功: ${successCount} 条`);
    console.log(`失败: ${errorCount} 条`);

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\n导入过程中出错:', error);
    throw error;
  } finally {
    client.release();
  }
}

// 执行导入
importData()
  .then(() => {
    console.log('\n所有数据处理完成');
    pool.end();
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n导入失败:', error);
    pool.end();
    process.exit(1);
  });
