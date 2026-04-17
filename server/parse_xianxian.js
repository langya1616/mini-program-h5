const XLSX = require('xlsx');

// 读取 Excel 文件
console.log('正在读取趁鲜切制 Excel 文件...');
const workbook = XLSX.readFile('/tmp/xianxian.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log(`总行数: ${jsonData.length}`);
console.log('\n前15行数据:');
console.log(JSON.stringify(jsonData.slice(0, 15), null, 2));

// 保存完整数据到文件
const fs = require('fs');
fs.writeFileSync('/tmp/xianxian_data.json', JSON.stringify(jsonData, null, 2));
console.log('\n完整数据已保存到 /tmp/xianxian_data.json');
