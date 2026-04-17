const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function fixData() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    console.log('=== 开始修复数据 ===\n');

    // 1. 删除异常数据
    console.log('Step 1: 删除异常数据...');

    const deleteQuery = `
      DELETE FROM xianxian_herbs
      WHERE herb_name IN ('未公布具体品种', '虎', '黄')
        AND company_id IN (SELECT id FROM xianxian_companies WHERE region = '湖北')
    `;

    const deleteResult = await client.query(deleteQuery);
    console.log(`  ✅ 删除了 ${deleteResult.rowCount} 条异常数据`);

    // 2. 选择一家有品种的企业
    console.log('\nStep 2: 选择企业...');

    const companyQuery = `
      SELECT c.id, c.company_name
      FROM xianxian_companies c
      WHERE c.region = '湖北'
        AND c.id IN (
          SELECT DISTINCT company_id
          FROM xianxian_herbs
          WHERE herb_name IS NOT NULL AND herb_name != ''
        )
      ORDER BY c.company_name
      LIMIT 1
    `;

    const companyResult = await client.query(companyQuery);

    if (companyResult.rows.length === 0) {
      console.error('  ❌ 没有找到有品种的企业');
      await client.query('ROLLBACK');
      await pool.end();
      process.exit(1);
    }

    const selectedCompany = companyResult.rows[0];
    console.log(`  ✅ 选择企业: ${selectedCompany.company_name} (ID: ${selectedCompany.id})`);

    // 3. 添加缺失的品种
    console.log('\nStep 3: 添加缺失的品种...');

    const missingHerbs = [
      '白茅根', '陈皮', '青风藤', '五加皮', '灵芝', '茯苓',
      '葛根', '菝葜', '白芍', '大血藤', '白蔹', '射干',
      '柴胡', '天花粉', '白前'
    ];

    let addedCount = 0;
    for (const herbName of missingHerbs) {
      // 先检查该品种是否已在湖北任何企业中存在
      const checkQuery = `
        SELECT COUNT(*) as count
        FROM xianxian_herbs h
        JOIN xianxian_companies c ON h.company_id = c.id
        WHERE c.region = '湖北' AND h.herb_name = $1
      `;

      const checkResult = await client.query(checkQuery, [herbName]);
      const count = parseInt(checkResult.rows[0].count);

      console.log(`  检查 ${herbName}: 已存在 ${count} 条记录`);

      if (count === 0) {
        // 添加到选定的企业
        await client.query(
          `INSERT INTO xianxian_herbs (company_id, herb_name)
           VALUES ($1, $2)`,
          [selectedCompany.id, herbName]
        );
        addedCount++;
        console.log(`    ✅ 成功添加: ${herbName}`);
      } else {
        console.log(`    ⏭️  已存在，跳过: ${herbName}`);
      }
    }

    console.log(`\n  ✅ 共添加了 ${addedCount} 个品种`);

    await client.query('COMMIT');

    console.log('\n=== 数据修复完成 ===');

    // 4. 验证修复结果
    console.log('\nStep 4: 验证修复结果...');

    const verifyQuery = `
      SELECT DISTINCT h.herb_name as "herbName"
      FROM xianxian_herbs h
      JOIN xianxian_companies c ON h.company_id = c.id
      WHERE c.region = '湖北'
        AND h.herb_name IS NOT NULL
        AND h.herb_name != ''
      ORDER BY h.herb_name
    `;

    const verifyResult = await client.query(verifyQuery);
    console.log(`  ✅ 当前湖北省品种总数: ${verifyResult.rows.length} 个`);

    const officialHerbs = [
      '川牛膝', '天麻', '木瓜', '白及', '白茅根', '陈皮', '黄连', '百部', '大黄',
      '独活', '杜仲', '骨碎补', '合欢皮', '厚朴', '黄柏', '黄精', '金樱子肉', '桔梗',
      '木香', '青风藤', '桑白皮', '五加皮', '玄参', '重楼', '灵芝', '茯苓', '白术',
      '葛根', '菝葜', '党参', '白芍', '大血藤', '虎杖', '白蔹', '射干', '柴胡', '天花粉', '白前'
    ];

    let allMatch = true;
    console.log('\n  验证每个品种是否存在:');
    officialHerbs.forEach((herb, index) => {
      const exists = verifyResult.rows.some(row => row.herbName === herb);
      const status = exists ? '✓' : '✗';
      console.log(`    ${index + 1}. ${herb} ${status}`);
      if (!exists) allMatch = false;
    });

    if (allMatch) {
      console.log('\n  🎉 所有 38 个品种都已正确添加！');
    } else {
      console.log('\n  ⚠️  仍有品种缺失，请检查！');
    }

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('\n数据修复失败:', error);
    throw error;
  } finally {
    client.release();
  }

  await pool.end();
}

fixData().catch(console.error);
