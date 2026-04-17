const XLSX = require('xlsx');
const { Pool } = require('pg');
const fs = require('fs');

// 数据库连接配置
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

// 读取 Excel 文件
console.log('正在读取 Excel 文件...');
const workbook = XLSX.readFile('/tmp/herbs.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// 第一行是标题，第二行是表头
const headers = jsonData[1];
const dataRows = jsonData.slice(2);

console.log(`找到 ${dataRows.length} 条药材数据`);

// 提取省份列表（从第3列开始）
const provinces = headers.slice(2);

console.log('省份列表:', provinces);

// 插入数据
async function importData() {
  const client = await pool.connect();
  let successCount = 0;
  let errorCount = 0;

  try {
    await client.query('BEGIN');

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];

      // 跳过空行
      if (!row[0] && !row[1]) continue;

      const herbName = row[0];
      const herbOrigin = row[1];

      if (!herbName) {
        console.log(`跳过第 ${i + 2} 行：药材名为空`);
        continue;
      }

      try {
        console.log(`正在导入：${herbName} (${i + 1}/${dataRows.length})`);

        // 1. 插入或更新药材
        const herbResult = await client.query(
          `INSERT INTO herbs (name, origin)
           VALUES ($1, $2)
           ON CONFLICT (name) DO UPDATE SET origin = EXCLUDED.origin
           RETURNING id`,
          [herbName, herbOrigin || null]
        );

        const herbId = herbResult.rows[0].id;

        // 2. 删除该药材旧的产区数据
        await client.query(
          `DELETE FROM herb_productions WHERE herb_id = $1`,
          [herbId]
        );

        // 3. 插入新的道地产区
        let productionCount = 0;
        for (let j = 0; j < provinces.length; j++) {
          const province = provinces[j];
          const productionArea = row[j + 2]; // 第3列开始是各省份的数据

          if (productionArea && productionArea.trim()) {
            await client.query(
              `INSERT INTO herb_productions (herb_id, province, production_area)
               VALUES ($1, $2, $3)`,
              [herbId, province, productionArea.trim()]
            );
            productionCount++;
          }
        }

        successCount++;
        console.log(`  ✅ 药材 "${herbName}" 导入成功，添加了 ${productionCount} 个产区\n`);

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
