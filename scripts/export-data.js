const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'postgres',
  port: 5432,
});

const OUTPUT_DIR = path.join(__dirname, '../deploy/backup/data');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 转义 SQL 值
function escapeValue(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  if (typeof value === 'string') {
    // 转义单引号
    const escaped = value.replace(/'/g, "''");
    return `'${escaped}'`;
  }
  if (typeof value === 'boolean') {
    return value ? 'TRUE' : 'FALSE';
  }
  if (value instanceof Date) {
    return `'${value.toISOString()}'`;
  }
  if (typeof value === 'object') {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  }
  return String(value);
}

// 导出单个表的数据
async function exportTable(tableName) {
  try {
    console.log(`开始导出表: ${tableName}`);

    // 获取表结构
    const columnsResult = await pool.query(`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = $1 AND table_schema = 'public'
      ORDER BY ordinal_position
    `, [tableName]);

    if (columnsResult.rows.length === 0) {
      console.log(`跳过表 ${tableName}: 没有列`);
      return;
    }

    const columns = columnsResult.rows.map(row => row.column_name);
    const columnNames = columns.join(', ');

    // 获取数据
    const dataResult = await pool.query(`
      SELECT * FROM ${tableName}
    `);

    const rows = dataResult.rows;
    const fileName = `${tableName}.sql`;
    const filePath = path.join(OUTPUT_DIR, fileName);

    // 生成 INSERT 语句
    const insertStatements = [];

    // 添加文件头
    insertStatements.push(`-- 表: ${tableName}`);
    insertStatements.push(`-- 导出时间: ${new Date().toISOString()}`);
    insertStatements.push(`-- 记录数: ${rows.length}`);
    insertStatements.push('');

    if (rows.length > 0) {
      // 生成 INSERT 语句
      for (const row of rows) {
        const values = columns.map(col => escapeValue(row[col]));
        const valuesStr = values.join(', ');
        insertStatements.push(`INSERT INTO ${tableName} (${columnNames}) VALUES (${valuesStr});`);
      }
    } else {
      insertStatements.push(`-- 表 ${tableName} 为空`);
    }

    // 写入文件
    fs.writeFileSync(filePath, insertStatements.join('\n'), 'utf8');

    console.log(`完成导出表: ${tableName} (${rows.length} 条记录, ${fs.statSync(filePath).size / 1024} KB)`);
  } catch (error) {
    console.error(`导出表 ${tableName} 失败:`, error.message);
  }
}

// 主函数
async function main() {
  try {
    console.log('开始导出数据库数据...');
    console.log('输出目录:', OUTPUT_DIR);
    console.log('');

    // 获取所有表名
    const tablesResult = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const tables = tablesResult.rows.map(row => row.table_name);

    console.log(`找到 ${tables.length} 个表`);
    console.log('');

    // 按表大小排序，先导出小表
    const tableSizes = [];
    for (const table of tables) {
      const countResult = await pool.query(`SELECT COUNT(*) as count FROM ${table}`);
      const count = parseInt(countResult.rows[0].count);
      tableSizes.push({ table, count });
    }

    // 按记录数排序
    tableSizes.sort((a, b) => a.count - b.count);

    // 导出每个表
    for (const { table } of tableSizes) {
      await exportTable(table);
    }

    console.log('');
    console.log('所有数据导出完成！');
    console.log('');
    console.log('导出的文件列表:');

    const files = fs.readdirSync(OUTPUT_DIR);
    files.forEach(file => {
      const filePath = path.join(OUTPUT_DIR, file);
      const stats = fs.statSync(filePath);
      console.log(`  ${file}: ${(stats.size / 1024).toFixed(2)} KB`);
    });

    console.log('');
    console.log(`总计: ${files.length} 个文件`);
  } catch (error) {
    console.error('导出失败:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
