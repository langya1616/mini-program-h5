#!/usr/bin/env node
/**
 * 数据库约束修复脚本
 * 在部署前修复 trading_posts 表的 status 字段 check constraint
 * 使用 Node.js 的 pg 库执行 SQL
 */

const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

async function fixDatabaseConstraints() {
  // 首先检查环境变量（包括平台注入的）
  let dbUrl = process.env.SUPABASE_URL;
  
  // 如果没有，尝试从 .env 文件加载
  if (!dbUrl) {
    const envPaths = [
      path.resolve(__dirname, '../.env'),
      path.resolve(__dirname, '../../.env'),
      path.resolve(__dirname, '../../.env.local'),
    ];
    for (const envPath of envPaths) {
      const result = dotenv.config({ path: envPath, silent: true });
      if (result.parsed && process.env.SUPABASE_URL) {
        console.log(`[fix-db] 从 ${envPath} 加载 SUPABASE_URL`);
        dbUrl = process.env.SUPABASE_URL;
        break;
      }
    }
  }
  
  // 如果仍然没有，尝试从 tcb-container.json 读取（Coze 平台配置）
  if (!dbUrl) {
    const tcbConfigPaths = [
      path.resolve(__dirname, '../../tcb-container.json'),
      path.resolve(__dirname, '../../../tcb-container.json'),
    ];
    for (const configPath of tcbConfigPaths) {
      try {
        if (fs.existsSync(configPath)) {
          const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
          if (config.envParams && config.envParams.SUPABASE_URL) {
            console.log(`[fix-db] 从 ${configPath} 加载 SUPABASE_URL`);
            dbUrl = config.envParams.SUPABASE_URL;
            break;
          }
        }
      } catch (e) {
        // 忽略读取错误
      }
    }
  }
  
  if (!dbUrl) {
    console.log('[fix-db] 跳过: 未找到 SUPABASE_URL 环境变量（由平台数据库迁移处理）');
    process.exit(0);  // 正常退出，让部署继续
  }
  
  console.log('[fix-db] 开始修复 trading_posts 表约束...');
  console.log('[fix-db] 数据库 URL:', dbUrl.replace(/:[^:@]+@/, ':***@')); // 隐藏密码
  
  try {
    // 解析数据库连接 URL
    const url = new URL(dbUrl);
    const pool = new Pool({
      host: url.hostname,
      port: parseInt(url.port || '5432'),
      user: url.username,
      password: url.password,
      database: url.pathname.replace('/', '') || 'postgres',
      ssl: { rejectUnauthorized: false },
    });
    
    // 1. 删除现有的 check constraint（避免与平台迁移冲突）
    try {
      await pool.query('ALTER TABLE trading_posts DROP CONSTRAINT IF EXISTS trading_posts_status_check');
      console.log('[fix-db] ✓ 已删除旧约束 trading_posts_status_check');
    } catch (e) {
      // 约束可能不存在，忽略
    }
    
    // 2. 更新无效状态值为 active（确保兼容平台迁移的约束）
    // 注意：平台迁移会创建自己的约束，我们只确保数据兼容
    const updateResult = await pool.query(`
      UPDATE trading_posts 
      SET status = 'active' 
      WHERE status IS NULL 
         OR status = '' 
         OR status NOT IN ('active', 'deleted')
    `);
    console.log(`[fix-db] ✓ 已更新 ${updateResult.rowCount} 行无效/非标准状态为 active`);
    
    // 3. 注意：不再创建约束，由 Coze 平台迁移系统处理
    console.log('[fix-db] ✓ 约束由平台迁移系统管理');
    
    await pool.end();
    console.log('[fix-db] ✓ 数据库约束修复完成!');
    process.exit(0);
  } catch (error) {
    console.error('[fix-db] ✗ 数据库修复失败:', error.message);
    // 不退出错误码，让部署继续进行
    process.exit(0);
  }
}

fixDatabaseConstraints();
