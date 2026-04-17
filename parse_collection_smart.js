const xlsx = require('xlsx');

async function main() {
  console.log('=== 解析饮片集采Excel文件（智能处理） ===\n');

  // 1. 读取Excel文件
  console.log('1. 读取Excel文件...');
  const workbook = xlsx.readFile('/tmp/collection_data.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // 2. 获取数据范围
  const range = xlsx.utils.decode_range(worksheet['!ref'] || 'A1');
  console.log(`   数据范围: A${range.s.r + 1} 到 ${xlsx.utils.encode_col(range.e.c)}${range.e.r + 1}`);

  // 3. 逐行解析数据（从第3行开始，即索引2）
  const data = [];
  let currentVariety = null;

  for (let row = 2; row <= range.e.r; row++) {
    // 获取单元格值
    const getCell = (col) => {
      const cell = worksheet[`${xlsx.utils.encode_col(col)}${row + 1}`];
      return cell ? cell.v : '';
    };

    const varietySeq = getCell(0); // 品种序号
    const year = getCell(1); // 年份
    const varietyName = getCell(2); // 品种名称
    const medicalCode = getCell(3); // 医保代码
    const standard = getCell(4); // 执行标准
    const description = getCell(5); // 性状描述
    const specCode = getCell(6); // 品规编号
    const spec = getCell(7); // 规格

    // 如果有品种名称，则更新当前品种信息
    if (varietyName && varietyName.trim()) {
      currentVariety = {
        varietySeq: varietySeq ? String(varietySeq).trim() : '',
        year: year ? String(year).trim() : '',
        varietyName: varietyName ? String(varietyName).trim() : '',
        medicalCode: medicalCode ? String(medicalCode).trim() : '',
        standard: standard ? String(standard).trim() : '',
        description: description ? String(description).trim() : '',
      };
    }

    // 如果有品规编号，则创建记录
    if (specCode && specCode.trim() && currentVariety) {
      data.push({
        ...currentVariety,
        specCode: String(specCode).trim(),
        spec: spec ? String(spec).trim() : '',
      });
    }
  }

  console.log(`   共解析 ${data.length} 条记录`);

  // 4. 显示前5条数据
  console.log('\n2. 前5条数据：');
  console.log('='.repeat(160));
  for (let i = 0; i < Math.min(5, data.length); i++) {
    const row = data[i];
    console.log(`\n记录 ${i + 1}:`);
    console.log(`  品种序号: ${row.varietySeq}`);
    console.log(`  年份: ${row.year}`);
    console.log(`  品种名称: ${row.varietyName}`);
    console.log(`  医保代码: ${row.medicalCode}`);
    console.log(`  执行标准: ${row.standard.substring(0, 30)}...`);
    console.log(`  性状描述: ${row.description.substring(0, 30)}...`);
    console.log(`  品规编号: ${row.specCode}`);
    console.log(`  规格: ${row.spec}`);
  }

  // 5. 统计数据
  const years = new Set();
  const varieties = new Set();
  const specsPerVariety = {};

  data.forEach(row => {
    years.add(row.year);
    varieties.add(row.varietyName);
    if (!specsPerVariety[row.varietyName]) {
      specsPerVariety[row.varietyName] = [];
    }
    specsPerVariety[row.varietyName].push(row.spec);
  });

  console.log(`\n3. 数据统计：`);
  console.log(`   不同年份: ${Array.from(years).join(', ')}`);
  console.log(`   不同品种: ${varieties.size} 种`);
  console.log(`   平均每品种规格数: ${(data.length / varieties.size).toFixed(2)} 个`);

  // 6. 显示部分品种的规格
  console.log(`\n4. 部分品种的规格列表：`);
  const sampleVarieties = Array.from(varieties).slice(0, 5);
  sampleVarieties.forEach(variety => {
    console.log(`\n   ${variety}:`);
    specsPerVariety[variety].forEach(spec => {
      console.log(`     - ${spec}`);
    });
  });
}

main().catch(console.error);
