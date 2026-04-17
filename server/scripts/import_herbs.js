const XLSX = require('xlsx');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

/**
 * 全国道地药材目录导入脚本
 * 
 * 功能：
 * 1. 读取Excel文件中的道地药材数据
 * 2. 按药材名称合并重复记录，保留所有道地产区信息
 * 3. 清空现有数据并导入合并后的数据
 * 
 * 注意：Excel中同一药材可能出现在多行，每行可能有不同省份的道地产区信息
 */

async function importHerbs() {
  console.log('开始导入道地药材数据...');
  
  // 读取Excel文件
  const workbook = XLSX.readFile('/tmp/herb_catalog.xlsx');
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  
  // 获取表头（省份列表），清理空格
  const headers = data[1];
  const provinces = headers.slice(2).map(p => p.toString().trim().replace(/\s+/g, ''));
  
  console.log('省份列表:', provinces);
  console.log('Excel数据行数:', data.length - 2);
  
  // 按药材名称分组，合并所有道地产区信息
  // 这样可以处理Excel中同一药材出现在多行的情况
  const herbMap = new Map();
  
  for (let i = 2; i < data.length; i++) {
    const row = data[i];
    if (!row || !row[0]) continue;
    
    const herbName = row[0].toString().trim();
    const origin = row[1] ? row[1].toString().trim() : '';
    
    if (!herbName) continue;
    
    if (!herbMap.has(herbName)) {
      herbMap.set(herbName, {
        origin: origin,
        productions: new Map() // province -> production_area
      });
    }
    
    const herb = herbMap.get(herbName);
    
    // 如果新的基原不为空，更新基原
    if (origin && origin.length > 0) {
      herb.origin = origin;
    }
    
    // 合并道地产区信息
    for (let j = 2; j < headers.length; j++) {
      const province = provinces[j - 2];
      const productionArea = row[j] ? row[j].toString().trim() : '';
      
      if (productionArea && productionArea.length > 0) {
        // 如果已有该省份记录，保留较长的描述
        if (herb.productions.has(province)) {
          const existing = herb.productions.get(province);
          if (productionArea.length > existing.length) {
            herb.productions.set(province, productionArea);
          }
        } else {
          herb.productions.set(province, productionArea);
        }
      }
    }
  }
  
  console.log('去重后药材数量:', herbMap.size);
  
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // 清空现有数据
    await client.query('DELETE FROM herb_productions');
    await client.query('DELETE FROM herbs');
    console.log('已清空现有数据');
    
    let herbCount = 0;
    let productionCount = 0;
    
    // 插入合并后的数据
    for (const [herbName, herb] of herbMap) {
      const herbResult = await client.query(
        'INSERT INTO herbs (name, origin, created_at) VALUES ($1, $2, NOW()) RETURNING id',
        [herbName, herb.origin]
      );
      
      const herbId = herbResult.rows[0].id;
      herbCount++;
      
      // 插入道地产区
      for (const [province, productionArea] of herb.productions) {
        await client.query(
          'INSERT INTO herb_productions (herb_id, province, production_area, created_at) VALUES ($1, $2, $3, NOW())',
          [herbId, province, productionArea]
        );
        productionCount++;
      }
      
      if (herbCount % 100 === 0) {
        console.log(`已处理 ${herbCount} 种药材...`);
      }
    }
    
    await client.query('COMMIT');
    console.log('\n导入完成!');
    console.log(`药材总数: ${herbCount}`);
    console.log(`道地产区记录: ${productionCount}`);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('导入失败:', error);
    throw error;
  } finally {
    client.release();
  }
  
  // 查询统计
  const result1 = await pool.query('SELECT COUNT(*) FROM herbs');
  const result2 = await pool.query('SELECT COUNT(*) FROM herb_productions');
  console.log('\n数据库统计:');
  console.log('药材总数:', result1.rows[0].count);
  console.log('道地产区总数:', result2.rows[0].count);
  
  // 按省份统计
  const provinceStats = await pool.query(`
    SELECT province, COUNT(*) as count 
    FROM herb_productions 
    GROUP BY province 
    ORDER BY count DESC
  `);
  console.log('\n各省道地药材数量:');
  provinceStats.rows.forEach(row => {
    console.log(`  ${row.province}: ${row.count}`);
  });
  
  await pool.end();
}

importHerbs().catch(console.error);
