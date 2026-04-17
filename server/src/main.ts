import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import * as express from 'express';
import { HttpStatusInterceptor } from '@/interceptors/http-status.interceptor';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { Pool } from 'pg';

// 加载环境变量
const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });
console.log('[main] 加载环境变量:', envPath);
console.log('[main] WECHAT_APPID:', process.env.WECHAT_APPID);

// 启动时修复数据库约束问题（仅更新数据，不创建约束）
async function fixDatabaseConstraints() {
  const dbUrl = process.env.SUPABASE_URL;
  if (!dbUrl) {
    console.log('[main] 未找到数据库配置，跳过数据库修复');
    return;
  }
  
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
    
    console.log('[main] 开始修复 trading_posts 表数据...');
    
    // 更新无效状态值为 active（仅保留 active 和 deleted，平台迁移会创建新约束）
    const updateResult = await pool.query(`
      UPDATE trading_posts 
      SET status = 'active' 
      WHERE status IS NULL 
         OR status = '' 
         OR status NOT IN ('active', 'deleted')
    `);
    console.log(`[main] 已更新 ${updateResult.rowCount} 行无效状态`);
    
    await pool.end();
    console.log('[main] 数据库数据修复完成');
  } catch (error) {
    console.error('[main] 数据库修复失败:', error);
    // 不阻止应用启动
  }
}

function parsePort(): number {
  const args = process.argv.slice(2);
  const portIndex = args.indexOf('-p');
  if (portIndex !== -1 && args[portIndex + 1]) {
    const port = parseInt(args[portIndex + 1], 10);
    if (!isNaN(port) && port > 0 && port < 65536) {
      return port;
    }
  }
  return 3000;
}

async function bootstrap() {
  // 注意：数据库约束和数据修复由平台迁移系统处理
  // 不得在此处添加任何数据库约束操作
  
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    exposedHeaders: ['Content-Length', 'X-Requested-With'],
    maxAge: 0, // 禁止缓存
  });
  app.setGlobalPrefix('api');
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // 禁止API缓存
  app.use((req, res, next) => {
    res.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.header('Pragma', 'no-cache');
    res.header('Expires', '0');
    next();
  });

  // 微信业务域名校验文件
  app.use('/xfR0MUDO3I.txt', (req, res) => {
    res.type('text/plain');
    res.send('12648de2eedb63eb688997102ae388d0');
  });

  // 全局拦截器：统一将 POST 请求的 201 状态码改为 200
  app.useGlobalInterceptors(new HttpStatusInterceptor());
  // 1. 开启优雅关闭 Hooks (关键!)
  app.enableShutdownHooks();

  // 2. 解析端口
  const port = parsePort();
  try {
    await app.listen(port, '0.0.0.0');
    console.log(`Server running on http://0.0.0.0:${port}`);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ 端口 ${port} 被占用! 请运行 'npx kill-port ${port}' 然后重试。`);
      process.exit(1);
    } else {
      throw err;
    }
  }
  console.log(`Application is running on: http://0.0.0.0:3000`);
}
bootstrap();
