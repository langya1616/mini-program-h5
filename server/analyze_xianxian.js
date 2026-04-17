const XLSX = require('xlsx');

// 读取 Excel 文件
const workbook = XLSX.readFile('/tmp/xianxian.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// 找出所有地区
const regions = new Set();
jsonData.forEach((row, index) => {
  if (index > 0 && row[0]) {
    regions.add(row[0]);
  }
});

console.log('所有地区:');
Array.from(regions).forEach(region => {
  console.log('  -', region);
});

console.log('\n数据统计:');
console.log('总行数:', jsonData.length);
console.log('地区数:', regions.size);

// 统计企业数
let companyCount = 0;
jsonData.forEach((row, index) => {
  if (index > 0 && row[3]) {
    companyCount++;
  }
});
console.log('企业数:', companyCount);
