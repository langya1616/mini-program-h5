const fs = require('fs');
const XLSX = require('xlsx');

const filePath = '/tmp/gap.xlsx';

console.log('检查GAP基地Excel文件...');
if (!fs.existsSync(filePath)) {
  console.error(`文件不存在: ${filePath}`);
  process.exit(1);
}

const stats = fs.statSync(filePath);
console.log(`文件大小: ${stats.size} bytes`);

// 读取Excel文件
console.log('\n正在读取Excel文件...');
try {
  const workbook = XLSX.readFile(filePath);
  console.log('✅ Excel文件读取成功！');

  const sheetName = workbook.SheetNames[0];
  console.log(`工作表名称: ${sheetName}`);
  console.log(`工作表数量: ${workbook.SheetNames.length}`);

  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`总行数: ${jsonData.length}`);
  console.log(`列数: ${jsonData[0] ? jsonData[0].length : 0}`);

  // 显示前10行
  console.log('\n前10行数据：');
  console.log('='.repeat(120));

  for (let i = 0; i < Math.min(10, jsonData.length); i++) {
    const row = jsonData[i];
    console.log(`\n第 ${i + 1} 行:`);
    row.forEach((cell, index) => {
      console.log(`  ${index}. ${cell}`);
    });
  }

  // 显示最后一行
  console.log(`\n\n最后一行（第 ${jsonData.length} 行）：`);
  console.log('='.repeat(120));
  const lastRow = jsonData[jsonData.length - 1];
  lastRow.forEach((cell, index) => {
    console.log(`  ${index}. ${cell}`);
  });

} catch (error) {
  console.error('读取Excel文件失败:', error.message);
}
