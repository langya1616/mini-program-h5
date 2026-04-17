const XLSX = require('xlsx');
const { Pool } = require('pg');

// 数据库连接配置
const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function createTable() {
  const client = await pool.connect();
  try {
    // 创建品种目录表
    await client.query(`
      CREATE TABLE IF NOT EXISTS xianxian_herb_catalog (
        id SERIAL PRIMARY KEY,
        province VARCHAR(100) NOT NULL,
        herb_name VARCHAR(200) NOT NULL,
        batch VARCHAR(200),
        publish_time VARCHAR(200),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ 品种目录表创建成功');
  } catch (error) {
    console.error('创建表失败:', error);
  } finally {
    client.release();
  }
}

async function importHerbCatalog() {
  const client = await pool.connect();
  
  try {
    console.log('开始导入趁鲜切制品种目录数据...');

    // 读取Excel文件
    const workbook = XLSX.readFile('assets/趁鲜切制品种目录2026.03.09 .xlsx');
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`读取到 ${data.length} 行数据`);

    // 开始事务
    await client.query('BEGIN');

    // 清空旧数据
    console.log('清空旧数据...');
    await client.query('TRUNCATE TABLE xianxian_herb_catalog RESTART IDENTITY CASCADE');
    console.log('旧数据已清空');

    let herbCount = 0;
    let lastProvince = null;
    let lastPublishTime = null;

    // 遍历数据并插入
    for (const row of data) {
      try {
        let province = row['省份'] || lastProvince;
        const totalCount = row['总计'];
        const herbsStr = row['品种'] || '';
        let publishTime = row['发布时间'];

        // 如果没有品种信息，跳过
        if (!herbsStr) {
          continue;
        }

        // 更新当前省份和发布时间
        if (row['省份']) {
          lastProvince = province;
        }
        
        if (publishTime) {
          // 转换Excel日期格式
          if (typeof publishTime === 'number') {
            const date = new Date((publishTime - 25569) * 86400 * 1000);
            publishTime = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
          }
          lastPublishTime = publishTime;
        } else {
          publishTime = lastPublishTime;
        }

        // 解析批次信息和药材列表
        let batch = '';
        let herbListStr = herbsStr;

        // 提取批次信息（如"第一批（共26个）："）
        const batchMatch = herbsStr.match(/第[一二三四五六七八九十\d]+[批、二三四五六七八九十批]（共\d+个）[：:]/);
        if (batchMatch) {
          batch = batchMatch[0].replace(/[：:]$/, '');
          herbListStr = herbsStr.substring(herbsStr.indexOf(batchMatch[0]) + batchMatch[0].length);
        }

        // 处理特殊格式（如"一、药材切片（共23个）"）
        const specialMatch = herbsStr.match(/[一二三四五六七八九十]+、[^（]+（共\d+个）[：:]?/);
        if (specialMatch) {
          batch = specialMatch[0].replace(/[：:]$/, '');
          herbListStr = herbsStr.substring(herbsStr.indexOf(specialMatch[0]) + specialMatch[0].length);
        }

        // 提取药材名称
        // 清理文本，移除说明性文字
        herbListStr = herbListStr
          .replace(/以下几种情况[\s\S]*$/, '')
          .replace(/符合现行版[\s\S]*$/, '')
          .replace(/其他省[\s\S]*$/, '')
          .replace(/\(注[\s\S]*?\)/g, '')
          .replace(/（注[\s\S]*?）/g, '')
          .trim();

        // 分割药材名称（按顿号、逗号分隔）
        const herbs = herbListStr
          .split(/[、，,；;\n]/)
          .map(h => h.trim())
          .filter(h => {
            // 过滤无效数据
            if (!h || h.length < 2) return false;
            // 过滤说明性文字
            if (h.includes('以下') || h.includes('符合') || h.includes('其他省')) return false;
            // 过滤数字开头的行
            if (/^\d/.test(h)) return false;
            // 过滤括号开头的行
            if (/^[（(]/.test(h)) return false;
            // 过滤"征集中"等状态
            if (h.includes('征集') || h.includes('待定') || h.includes('正在')) return false;
            return true;
          });

        // 插入药材数据
        for (const herbName of herbs) {
          // 再次清理药材名称
          const cleanHerbName = herbName
            .replace(/[（(][^）)]*[）)]/g, '') // 移除括号内容
            .replace(/\s+/g, '')
            .trim();

          if (cleanHerbName && cleanHerbName.length >= 2) {
            await client.query(
              `INSERT INTO xianxian_herb_catalog (province, herb_name, batch, publish_time)
               VALUES ($1, $2, $3, $4)`,
              [province, cleanHerbName, batch, publishTime]
            );
            herbCount++;
          }
        }

        if (herbCount % 100 === 0) {
          console.log(`已导入 ${herbCount} 个药材品种...`);
        }
      } catch (error) {
        console.error(`处理行失败:`, error.message);
      }
    }

    // 提交事务
    await client.query('COMMIT');

    console.log('\n导入完成！');
    console.log(`成功导入: ${herbCount} 个药材品种`);

    // 验证数据
    const countResult = await client.query('SELECT COUNT(*) FROM xianxian_herb_catalog');
    console.log(`\n数据库中总共有 ${countResult.rows[0].count} 条品种目录记录`);

    // 显示各省份数据统计
    const provinceStats = await client.query(`
      SELECT province, COUNT(DISTINCT herb_name) as herb_count
      FROM xianxian_herb_catalog
      GROUP BY province
      ORDER BY herb_count DESC
    `);
    console.log('\n各省品种数量统计:');
    provinceStats.rows.forEach(row => {
      console.log(`  ${row.province}: ${row.herb_count} 个品种`);
    });

    // 显示部分数据示例
    const sampleData = await client.query(`
      SELECT province, herb_name, batch, publish_time
      FROM xianxian_herb_catalog
      LIMIT 10
    `);
    console.log('\n前10条数据示例:');
    console.log(JSON.stringify(sampleData.rows, null, 2));

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('导入失败:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// 执行
async function main() {
  await createTable();
  await importHerbCatalog();
}

main();
