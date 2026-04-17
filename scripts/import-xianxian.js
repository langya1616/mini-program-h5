const XLSX = require('xlsx');
const { Pool } = require('pg');

// 数据库连接配置
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function importXianxian() {
  const client = await pool.connect();
  
  try {
    console.log('开始导入趁鲜切制数据...');

    // 读取Excel文件
    const workbook = XLSX.readFile('assets/趁鲜切制目录及企业2026.03.09.xlsx');
    const sheetName = workbook.SheetNames[0]; // 使用第一个sheet：趁鲜企业
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`读取到 ${data.length} 行数据`);

    // 开始事务
    await client.query('BEGIN');

    // 清空旧数据
    console.log('清空旧数据...');
    await client.query('TRUNCATE TABLE xianxian_herbs RESTART IDENTITY CASCADE');
    await client.query('TRUNCATE TABLE xianxian_companies RESTART IDENTITY CASCADE');
    console.log('旧数据已清空');

    let companyCount = 0;
    let herbCount = 0;
    let sequence = 1;

    // 记录上一行的地区，用于填充空地区
    let lastRegion = null;

    // 遍历数据并插入
    for (const row of data) {
      try {
        let region = row['地区'] || null;
        const publishTime = row['公布时间'] || null;
        const publishUnit = row['公布单位'] || null;
        const companyName = row['企业名称'] || null;
        const herbsStr = row['产地加工品种/趁鲜切制品种'] || '';
        const other = row['其他'] || null;
        const remark = row['备注'] || null;

        // 如果没有企业名称，跳过该行
        if (!companyName) {
          continue;
        }

        // 如果地区为空，使用上一行的地区
        if (!region) {
          region = lastRegion;
        } else {
          lastRegion = region;
        }

        // 如果仍然没有地区，使用默认值
        if (!region) {
          region = '未知地区';
        }

        // 插入企业数据
        const companyResult = await client.query(
          `INSERT INTO xianxian_companies (region, publish_time, company_name, other, remark, sequence)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
          [region, publishTime, companyName, other, remark, sequence++]
        );

        const companyId = companyResult.rows[0].id;
        companyCount++;

        // 解析药材品种（按顿号、逗号、空格分隔）
        if (herbsStr) {
          // 替换各种分隔符为统一的分隔符
          const normalizedStr = herbsStr
            .replace(/[、，,；;]/g, ',')
            .replace(/\s+/g, ',');
          
          const herbs = normalizedStr
            .split(',')
            .map(h => h.trim())
            .filter(h => h && h.length >= 2);

          // 插入药材数据
          for (const herbName of herbs) {
            await client.query(
              `INSERT INTO xianxian_herbs (company_id, herb_name)
               VALUES ($1, $2)`,
              [companyId, herbName]
            );
            herbCount++;
          }
        }

        if (companyCount % 100 === 0) {
          console.log(`已导入 ${companyCount} 家企业，${herbCount} 个药材品种...`);
        }
      } catch (error) {
        console.error(`插入第 ${companyCount + 1} 行失败:`, error.message);
      }
    }

    // 提交事务
    await client.query('COMMIT');

    console.log('\n导入完成！');
    console.log(`成功导入: ${companyCount} 家企业`);
    console.log(`成功导入: ${herbCount} 个药材品种`);

    // 验证数据
    const companyResult = await client.query('SELECT COUNT(*) FROM xianxian_companies');
    const herbResult = await client.query('SELECT COUNT(*) FROM xianxian_herbs');
    
    console.log(`\n数据库中总共有 ${companyResult.rows[0].count} 家趁鲜切制企业`);
    console.log(`数据库中总共有 ${herbResult.rows[0].count} 个药材品种`);

    // 显示前5条企业数据
    const sampleCompanies = await client.query(`
      SELECT c.id, c.region, c.company_name, 
             array_agg(h.herb_name) as herbs
      FROM xianxian_companies c
      LEFT JOIN xianxian_herbs h ON c.id = h.company_id
      GROUP BY c.id, c.region, c.company_name
      LIMIT 5
    `);
    console.log('\n前5家企业数据示例:');
    console.log(JSON.stringify(sampleCompanies.rows, null, 2));

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('导入失败:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 执行导入
importXianxian();
