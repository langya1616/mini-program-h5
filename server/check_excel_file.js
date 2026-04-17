const XLSX = require('xlsx');

// 读取 Excel 文件
console.log('正在读取趁鲜切制 Excel 文件...');
try {
  const workbook = XLSX.readFile('/tmp/xianxian.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log('Excel 文件读取成功！');
  console.log(`总行数: ${jsonData.length}`);
  console.log(`列数: ${jsonData[0].length}`);

  // 显示前 5 行
  console.log('\n前 5 行数据：');
  console.log('='.repeat(120));

  for (let i = 0; i < Math.min(5, jsonData.length); i++) {
    const row = jsonData[i];
    console.log(`第 ${i + 1} 行:`);
    console.log(`  0. 地区: ${row[0] || ''}`);
    console.log(`  1. 公布时间: ${row[1] || ''}`);
    console.log(`  2. 序号: ${row[2] || ''}`);
    console.log(`  3. 企业名称: ${row[3] || ''}`);
    console.log(`  4. 药材品种: ${row[4] || ''}`);
    console.log(`  5. 其他: ${row[5] || ''}`);
    console.log(`  6. 备注: ${row[6] || ''}`);
    console.log('');
  }

  // 查找湖北省的数据
  console.log('\n湖北省数据（前 20 行）：');
  console.log('='.repeat(120));

  let currentRegion = '';
  let hubeiCount = 0;

  for (let i = 0; i < jsonData.length; i++) {
    const row = jsonData[i];

    // 更新当前地区
    if (row[0]) {
      currentRegion = row[0];
    }

    // 如果是湖北省，显示数据
    if (currentRegion === '湖北' && row[3]) {
      hubeiCount++;
      if (hubeiCount <= 20) {
        console.log(`第 ${i + 1} 行:`);
        console.log(`  地区: ${currentRegion}`);
        console.log(`  公布时间: ${row[1] || ''}`);
        console.log(`  企业名称: ${row[3]}`);
        console.log(`  药材品种: ${row[4] || '无'}`);
        console.log(`  其他: ${row[5] || ''}`);
        console.log(`  备注: ${row[6] || ''}`);
        console.log('');
      }
    }
  }

  console.log(`\n湖北省总企业数: ${hubeiCount}`);

} catch (error) {
  console.error('读取 Excel 文件失败:', error.message);
  console.error('\n可能的原因：');
  console.error('1. Excel 文件不存在');
  console.error('2. Excel 文件路径错误');
  console.error('3. Excel 文件格式不支持');
}
