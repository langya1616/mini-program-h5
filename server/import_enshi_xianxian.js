/**
 * 导入恩施州中药材产地加工（趁鲜切制）第二批试点企业数据
 */
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || process.env.DATABASE_URL,
});

// 恩施州第二批试点企业数据
const enshiCompanies = [
  {
    companyName: '湖北中耀药业股份有限公司',
    personInCharge: '李进',
    herbs: '川牛膝、天麻、木瓜、白及、陈皮、黄连、百部、大黄、独活、杜仲、骨碎补、合欢皮、厚朴、黄柏、黄精、金樱子肉、桔梗、灵芝、木香、青风藤、五加皮、玄参、重楼、白术、葛根、党参、白芍、大血藤、虎杖、射干、柴胡、天花粉、白前、桑白皮'
  },
  {
    companyName: '利川市恒大药业有限责任公司',
    personInCharge: '邓迎兵',
    herbs: '虎杖、黄连、大黄、骨碎补、合欢皮、重楼、黄精、玄参、木瓜、黄柏、独活、杜仲、厚朴、白术、葛根'
  },
  {
    companyName: '利川市远志中药材有限责任公司',
    personInCharge: '邓如安',
    herbs: '杜仲、厚朴、黄柏、独活、白及、重楼、黄连、玄参、骨碎补、黄精、党参、白术、葛根、木瓜、川牛膝、大黄'
  },
  {
    companyName: '湖北鄂达生物科技有限公司',
    personInCharge: '张宗铭',
    herbs: '黄精、大黄、独活、杜仲、厚朴、黄柏、黄连、玄参、川牛膝、天麻、葛根、党参'
  },
  {
    companyName: '利川市容亿农业科技有限公司',
    personInCharge: '龙艳容',
    herbs: '大黄、黄连、虎杖、骨碎补、重楼、黄精、玄参、木香、黄柏、独活、杜仲、厚朴、白术、葛根'
  },
  {
    companyName: '湖北天吉康药业有限公司',
    personInCharge: '王正全',
    herbs: '黄连、大黄、黄精、川牛膝、黄柏、厚朴、独活、杜仲、木香、玄参、天麻、木瓜、骨碎补、桔梗、重楼、虎杖'
  },
  {
    companyName: '利川市楚盛堂中药材有限公司',
    personInCharge: '陈前',
    herbs: '黄连'
  },
  {
    companyName: '湖北宜泉中药材有限公司',
    personInCharge: '王安平',
    herbs: '黄连、大黄、川牛膝、黄柏、厚朴、独活、杜仲、木香、玄参、天麻、木瓜、合欢皮、骨碎补'
  },
  {
    companyName: '玖远药业(湖北恩施)有限公司',
    personInCharge: '刘磊',
    herbs: '黄连、白术、川牛膝、黄柏、厚朴、独活、杜仲、木香、玄参、天麻、木瓜、骨碎补、合欢皮、金樱子肉'
  },
  {
    companyName: '恩施市林汇中药科技有限责任公司',
    personInCharge: '陈仕林',
    herbs: '川牛膝、党参、大黄、厚朴、杜仲、黄柏、独活、木香、黄连、天麻'
  },
  {
    companyName: '恩施市磊益生态农业发展有限责任公司',
    personInCharge: '裴成娥',
    herbs: '川牛膝、党参、大黄、黄柏、独活、木香、黄连、天麻、厚朴'
  },
  {
    companyName: '湖北硒盛源药材有限公司',
    personInCharge: '孙国久',
    herbs: '黄连、大黄、虎杖、黄精、川牛膝、厚朴、黄柏、天麻、杜仲、玄参、骨碎补'
  },
  {
    companyName: '宣恩县宏鹏药业有限公司',
    personInCharge: '谢长宏',
    herbs: '白术、大血藤、虎杖、合欢皮、厚朴、杜仲、黄柏、黄连、木瓜、玄参'
  },
  {
    companyName: '来凤凤硒中药材开发有限公司',
    personInCharge: '杨克勤',
    herbs: '白术、川牛膝、大黄、独活、杜仲、厚朴、虎杖、黄柏、黄精、金樱子肉、木瓜、天麻、玄参'
  },
  {
    companyName: '湖北省众惠生态中药材有限公司',
    personInCharge: '樊传松',
    herbs: '黄柏、杜仲、厚朴、黄精、白术、骨碎补、玄参、虎杖'
  },
  {
    companyName: '湖北省康越药业有限责任公司',
    personInCharge: '王小玲',
    herbs: '川牛膝、白术、厚朴、独活、天麻、黄柏、黄连、杜仲、玄参、党参、黄精、大黄、白及、重楼'
  },
  // 鹤峰县企业
  {
    companyName: '楚杏堂药业（鹤峰）有限公司',
    personInCharge: '刘立超',
    herbs: '虎杖、党参、葛根、白术、灵芝、重楼、五加皮、木香、桔梗、黄精、陈皮、天麻、百部、骨碎补、合欢皮、桑白皮'
  },
  {
    companyName: '恩施诚实通中药材产业发展有限公司',
    personInCharge: '雷先菊',
    herbs: '川牛膝、黄连、百部、骨碎补、黄柏、木香、党参、虎杖、白术、合欢皮'
  },
  {
    companyName: '湖北硒施宝药业有限公司',
    personInCharge: '李正冬',
    herbs: '木香'
  },
  {
    companyName: '恩施州塬耀农业有限责任公司',
    personInCharge: '卢应学',
    herbs: '重楼、葛根、百部、天麻、桔梗、合欢皮'
  },
  {
    companyName: '恩施市峰岚板桥党参有限公司',
    personInCharge: '王开明',
    herbs: '白及、葛根、黄精、黄连、木瓜、白术、玄参'
  }
];

async function importEnshiData() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('=== 开始导入恩施州第二批试点企业数据 ===\n');
    
    const region = '湖北';
    const publishTime = '2026年3月26日';
    const batch = '第二批';
    
    let companyCount = 0;
    let herbCount = 0;
    
    for (let i = 0; i < enshiCompanies.length; i++) {
      const company = enshiCompanies[i];
      
      console.log(`\n[${i + 1}/${enshiCompanies.length}] 处理企业: ${company.companyName}`);
      
      // 1. 检查企业是否已存在
      const checkCompanyQuery = `
        SELECT id FROM xianxian_companies 
        WHERE company_name = $1 AND region = $2
      `;
      const checkResult = await client.query(checkCompanyQuery, [company.companyName, region]);
      
      let companyId;
      
      if (checkResult.rows.length > 0) {
        // 企业已存在，更新信息
        companyId = checkResult.rows[0].id;
        console.log(`  企业已存在，ID: ${companyId}`);
        
        // 更新 other 字段，添加批次信息
        const updateQuery = `
          UPDATE xianxian_companies 
          SET other = COALESCE(other || '；', '') || '负责人：' || $1 || '；批次：' || $2
          WHERE id = $3
        `;
        await client.query(updateQuery, [company.personInCharge, batch, companyId]);
        console.log(`  已更新企业信息`);
        
        // 删除该企业的所有药材记录，重新导入
        await client.query('DELETE FROM xianxian_herbs WHERE company_id = $1', [companyId]);
        console.log(`  已删除旧的药材记录`);
      } else {
        // 插入新企业
        const insertCompanyQuery = `
          INSERT INTO xianxian_companies (region, publish_time, sequence, company_name, other)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
        `;
        const insertResult = await client.query(insertCompanyQuery, [
          region,
          publishTime,
          1000 + i + 1, // 使用较大的序号，避免与现有数据冲突
          company.companyName,
          `负责人：${company.personInCharge}；批次：${batch}`
        ]);
        companyId = insertResult.rows[0].id;
        console.log(`  新增企业，ID: ${companyId}`);
        companyCount++;
      }
      
      // 2. 插入药材品种
      const herbList = company.herbs
        .split(/[,、，]+/)
        .map(h => h.trim())
        .filter(h => h);
      
      for (const herbName of herbList) {
        await client.query(
          `INSERT INTO xianxian_herbs (company_id, herb_name) VALUES ($1, $2)`,
          [companyId, herbName]
        );
        herbCount++;
      }
      
      console.log(`  已添加 ${herbList.length} 个药材品种: ${herbList.join('、')}`);
    }
    
    await client.query('COMMIT');
    
    console.log('\n=== 导入完成 ===');
    console.log(`新增企业: ${companyCount} 家`);
    console.log(`新增/更新药材记录: ${herbCount} 条`);
    
    // 验证导入结果
    console.log('\n=== 验证导入结果 ===');
    const verifyQuery = `
      SELECT c.company_name, c.other, 
             ARRAY_AGG(h.herb_name ORDER BY h.herb_name) as herbs
      FROM xianxian_companies c
      LEFT JOIN xianxian_herbs h ON c.id = h.company_id
      WHERE c.company_name = ANY($1)
      GROUP BY c.id, c.company_name, c.other
      ORDER BY c.company_name
    `;
    const verifyResult = await client.query(verifyQuery, [enshiCompanies.map(c => c.companyName)]);
    
    console.log(`\n已导入企业数量: ${verifyResult.rows.length} 家`);
    
    for (const row of verifyResult.rows) {
      console.log(`\n- ${row.company_name}`);
      console.log(`  信息: ${row.other}`);
      console.log(`  药材: ${row.herbs?.filter(h => h).join('、') || '无'}`);
    }
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('导入失败:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

importEnshiData().catch(console.error);
