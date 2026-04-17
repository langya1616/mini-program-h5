const fs = require('fs');
const XLSX = require('xlsx');

// 检查文件是否存在
console.log('检查 Excel 文件...');
const filePath = '/tmp/xianxian.xlsx';

if (!fs.existsSync(filePath)) {
  console.error(`文件不存在: ${filePath}`);
  process.exit(1);
}

const stats = fs.statSync(filePath);
console.log(`文件大小: ${stats.size} bytes`);
console.log(`文件修改时间: ${stats.mtime}`);

// 尝试读取文件
console.log('\n尝试读取 Excel 文件...');
try {
  // 方法 1: 直接读取
  const workbook = XLSX.readFile(filePath);
  console.log('✅ 方法 1 成功！');

  const sheetName = workbook.SheetNames[0];
  console.log(`工作表名称: ${sheetName}`);
  console.log(`工作表数量: ${workbook.SheetNames.length}`);

  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`总行数: ${jsonData.length}`);
  console.log(`列数: ${jsonData[0] ? jsonData[0].length : 0}`);

  // 显示标题行
  if (jsonData.length > 0) {
    console.log('\n标题行:');
    console.log(jsonData[0]);
  }

} catch (error) {
  console.error('❌ 方法 1 失败:', error.message);

  try {
    // 方法 2: 使用 buffer 读取
    console.log('\n尝试方法 2: 使用 buffer 读取...');
    const buffer = fs.readFileSync(filePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    console.log('✅ 方法 2 成功！');

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    console.log(`总行数: ${jsonData.length}`);
    console.log(`列数: ${jsonData[0] ? jsonData[0].length : 0}`);

  } catch (error2) {
    console.error('❌ 方法 2 失败:', error2.message);

    try {
      // 方法 3: 使用 base64 读取
      console.log('\n尝试方法 3: 使用 base64 读取...');
      const buffer = fs.readFileSync(filePath);
      const base64 = buffer.toString('base64');
      const workbook = XLSX.read(base64, { type: 'base64' });
      console.log('✅ 方法 3 成功！');

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      console.log(`总行数: ${jsonData.length}`);
      console.log(`列数: ${jsonData[0] ? jsonData[0].length : 0}`);

    } catch (error3) {
      console.error('❌ 方法 3 失败:', error3.message);
      console.error('\n所有方法都失败了，可能文件损坏或格式不支持。');
    }
  }
}
