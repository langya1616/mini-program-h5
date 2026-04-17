#!/usr/bin/env node

/**
 * PostgreSQL map 格式转换工具
 * 将 exec_sql 导出的 map 格式转换为标准 JSON 格式
 *
 * 使用方法:
 * node scripts/convert-postgres-map.js herbs_raw.json herbs.json
 */

const fs = require('fs');

function parseMap(mapStr) {
  // map[key:value key:value]
  // 去掉 map[ 和 ]
  const content = mapStr.substring(4, mapStr.length - 1);

  const parts = content.split(' ');
  const obj = {};
  let currentKey = '';
  let currentValue = '';

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (part.includes(':')) {
      // 这是 key:value 格式
      const colonIndex = part.indexOf(':');
      const key = part.substring(0, colonIndex);
      const value = part.substring(colonIndex + 1);

      if (currentKey) {
        obj[currentKey] = currentValue.trim();
        currentValue = '';
      }
      currentKey = key;
      currentValue = value;
    } else {
      // 这是 value 的一部分
      currentValue += ' ' + part;
    }
  }

  if (currentKey) {
    obj[currentKey] = currentValue.trim();
  }

  return obj;
}

function convertMapToJson(inputFile, outputFile) {
  console.log(`读取文件: ${inputFile}`);

  let content = fs.readFileSync(inputFile, 'utf8');

  // 跳过第一行的表头
  const lines = content.split('\n');
  if (lines[0].trim() === 'json_agg') {
    content = lines.slice(1).join('\n');
  }

  // 去掉外层的引号（如果整个内容被引号包围）
  content = content.trim();
  if (content.startsWith('"') && content.endsWith('"')) {
    content = content.substring(1, content.length - 1);
  }

  // 匹配所有 map[...] 并转换
  const mapRegex = /map\[([^\]]+)\]/g;
  const maps = [];
  let match;

  while ((match = mapRegex.exec(content)) !== null) {
    const mapStr = match[0];
    const obj = parseMap(mapStr);
    maps.push(obj);
  }

  // 转换为标准 JSON
  const jsonStr = JSON.stringify(maps, null, 2);

  fs.writeFileSync(outputFile, jsonStr, 'utf8');
  console.log(`转换完成: ${outputFile}`);
  console.log(`记录数: ${maps.length}`);
  console.log(`文件大小: ${Math.round(fs.statSync(outputFile).size / 1024)}KB`);
}

function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log('使用方法: node convert-postgres-map.js <输入文件> <输出文件>');
    console.log('示例: node convert-postgres-map.js herbs_raw.json herbs.json');
    process.exit(1);
  }

  const inputFile = args[0];
  const outputFile = args[1];

  if (!fs.existsSync(inputFile)) {
    console.error(`错误: 输入文件不存在: ${inputFile}`);
    process.exit(1);
  }

  try {
    convertMapToJson(inputFile, outputFile);
  } catch (error) {
    console.error('转换失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { parseMap, convertMapToJson };
