const xlsx = require('xlsx');

async function main() {
  console.log('=== 解析饮片集采Excel文件（完整数据） ===\n');

  // 1. 读取Excel文件
  console.log('1. 读取Excel文件...');
  const workbook = xlsx.readFile('/tmp/collection_data.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // 使用 range: 2 从第3行开始解析（第3行是第一条数据）
  const jsonData = xlsx.utils.sheet_to_json(worksheet, { range: 2 });

  console.log(`   共读取 ${jsonData.length} 条记录`);
  console.log(`   列名: ${Object.keys(jsonData[0] || {}).join(', ')}`);

  // 2. 显示前5条数据
  console.log('\n2. 前5条数据：');
  console.log('='.repeat(160));
  for (let i = 0; i < Math.min(5, jsonData.length); i++) {
    const row = jsonData[i];
    console.log(`\n记录 ${i + 1}:`);
    console.log(JSON.stringify(row, null, 2));
  }

  // 3. 统计不同年份
  const years = new Set();
  const varieties = new Set();
  
  jsonData.forEach(row => {
    if (row['年份']) years.add(row['年份']);
    if (row['品种名称']) varieties.add(row['品种名称']);
  });

  console.log(`\n3. 数据统计：`);
  console.log(`   不同年份: ${Array.from(years).join(', ')}`);
  console.log(`   不同品种: ${varieties.size} 种`);
}

main().catch(console.error);
