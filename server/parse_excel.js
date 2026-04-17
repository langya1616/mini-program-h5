const XLSX = require('xlsx');
const fs = require('fs');

// 读取 Excel 文件
const workbook = XLSX.readFile('/tmp/herbs.xlsx');

// 获取第一个工作表
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// 转换为 JSON（第一行作为标题）
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('=== Excel 文件解析结果 ===\n');
console.log(`总行数: ${jsonData.length}`);
console.log('\n前10行数据:');
console.log(JSON.stringify(jsonData.slice(0, 10), null, 2));

// 保存完整数据到文件
fs.writeFileSync('/tmp/herbs_data.json', JSON.stringify(jsonData, null, 2));
console.log('\n完整数据已保存到 /tmp/herbs_data.json');
