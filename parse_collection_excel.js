const xlsx = require('xlsx');

async function main() {
  console.log('=== 解析饮片集采Excel文件 ===\n');

  // 1. 读取Excel文件
  console.log('1. 读取Excel文件...');
  const workbook = xlsx.readFile('/tmp/collection_data.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // 显示原始数据的前15行
  console.log('2. 原始数据（前15行）：');
  console.log('='.repeat(160));

  for (let i = 0; i < 15; i++) {
    const cellA = worksheet[`A${i + 1}`];
    const cellB = worksheet[`B${i + 1}`];
    const cellC = worksheet[`C${i + 1}`];
    const cellD = worksheet[`D${i + 1}`];
    const cellE = worksheet[`E${i + 1}`];
    const cellF = worksheet[`F${i + 1}`];
    const cellG = worksheet[`G${i + 1}`];
    const cellH = worksheet[`H${i + 1}`];

    console.log(`\n行 ${i + 1}:`);
    console.log(`  A: ${cellA ? cellA.v : ''}`);
    console.log(`  B: ${cellB ? cellB.v : ''}`);
    console.log(`  C: ${cellC ? cellC.v : ''}`);
    console.log(`  D: ${cellD ? cellD.v : ''}`);
    console.log(`  E: ${cellE ? cellE.v : ''}`);
    console.log(`  F: ${cellF ? cellF.v : ''}`);
    console.log(`  G: ${cellG ? cellG.v : ''}`);
    console.log(`  H: ${cellH ? cellH.v : ''}`);
  }
}

main().catch(console.error);
