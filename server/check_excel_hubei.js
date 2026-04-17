const XLSX = require('xlsx');

// 读取 Excel 文件
console.log('正在读取趁鲜切制 Excel 文件...');
const workbook = XLSX.readFile('/tmp/xianxian.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// 第一行是标题，第二行开始是数据
const dataRows = jsonData.slice(1);

console.log(`\n找到 ${dataRows.length} 条数据\n`);

// 统计湖北省的药材品种
let currentRegion = '';
const hubeiHerbs = new Set();

for (let i = 0; i < dataRows.length; i++) {
  const row = dataRows[i];

  // 更新当前地区
  if (row[0]) {
    currentRegion = row[0];
  }

  // 如果是湖北省，解析药材品种
  if (currentRegion === '湖北') {
    const herbs = row[4] || '';
    if (herbs.trim()) {
      // 用顿号、逗号、空格等分隔符分割药材名称
      const herbList = herbs
        .split(/[,、，\s]+/)
        .map(h => h.trim())
        .filter(h => h && h.length > 1);
      
      herbList.forEach(herb => hubeiHerbs.add(herb));
    }
  }
}

console.log('湖北省所有药材品种（从原始 Excel 文件）：');
console.log('='.repeat(80));
Array.from(hubeiHerbs).sort().forEach((herb, index) => {
  console.log(`${index + 1}. ${herb}`);
});
console.log(`\n总计: ${hubeiHerbs.size} 个`);
