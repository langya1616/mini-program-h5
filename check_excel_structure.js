const xlsx = require('xlsx');

async function main() {
  console.log('=== 检查Excel数据结构 ===\n');

  const workbook = xlsx.readFile('/tmp/collection_data.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // 获取数据范围
  const range = xlsx.utils.decode_range(worksheet['!ref'] || 'A1');
  console.log(`数据范围: A${range.s.r + 1} 到 ${xlsx.utils.encode_col(range.e.c)}${range.e.r + 1}`);
  console.log(`总列数: ${range.e.c - range.s.c + 1}`);
  console.log(`总行数: ${range.e.r - range.s.r + 1}`);

  // 逐行读取前20行的所有列数据
  console.log('\n前20行所有列数据：');
  console.log('='.repeat(200));

  for (let row = 0; row < Math.min(20, range.e.r + 1); row++) {
    console.log(`\n行 ${row + 1}:`);
    const rowData = {};

    for (let col = 0; col <= range.e.c; col++) {
      const colName = xlsx.utils.encode_col(col);
      const cell = worksheet[`${colName}${row + 1}`];
      const value = cell ? cell.v : '';

      if (value) {
        rowData[colName] = value;
        // 显示前200个字符
        const displayValue = String(value).length > 200
          ? String(value).substring(0, 200) + '...'
          : value;
        console.log(`  ${colName}: ${displayValue}`);
      }
    }

    if (Object.keys(rowData).length === 0) {
      console.log('  (空行)');
    }
  }
}

main().catch(console.error);
