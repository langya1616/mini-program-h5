const XLSX = require('xlsx');

const filePath = '/tmp/gap.xlsx';

console.log('=== 详细分析GAP基地Excel文件 ===\n');

const workbook = XLSX.readFile(filePath);
const worksheet = workbook.Sheets['全国公示清单'];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log(`总行数: ${jsonData.length}`);
console.log(`列数: ${jsonData[0] ? jsonData[0].length : 0}\n`);

// 显示所有工作表名称
console.log('工作表列表:');
workbook.SheetNames.forEach((name, index) => {
  console.log(`${index + 1}. ${name}`);
});

// 显示列名
console.log('\n列名:');
const headers = jsonData[1];
headers.forEach((header, index) => {
  console.log(`${index}. ${header}`);
});

// 统计每列的数据完整性
console.log('\n\n数据完整性统计:');
for (let i = 0; i < headers.length; i++) {
  let filledCount = 0;
  let emptyCount = 0;
  for (let j = 2; j < jsonData.length; j++) {
    const cell = jsonData[j][i];
    if (cell !== undefined && cell !== null && cell !== '') {
      filledCount++;
    } else {
      emptyCount++;
    }
  }
  console.log(`列 ${i} (${headers[i]}): ${filledCount} 行有数据, ${emptyCount} 行为空`);
}

// 显示第2-20行的详细数据
console.log('\n\n详细数据（第2-20行）：');
console.log('='.repeat(150));

for (let i = 2; i < Math.min(20, jsonData.length); i++) {
  const row = jsonData[i];
  console.log(`\n第 ${i + 1} 行:`);
  for (let j = 0; j < headers.length; j++) {
    const cell = row[j];
    if (cell !== undefined && cell !== null && cell !== '') {
      console.log(`  ${j}. ${headers[j]}: ${cell}`);
    }
  }
}
