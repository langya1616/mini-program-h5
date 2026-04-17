const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require'
});

async function createTables() {
  console.log('=== 创建用户相关表 ===\n');

  try {
    // 1. 创建用户表
    console.log('1. 创建 users 表...');
    const createUsersSQL = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        role VARCHAR(20) DEFAULT 'guest', -- guest, member, admin
        query_count INTEGER DEFAULT 0, -- 查询次数
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createUsersSQL);
    console.log('✓ users 表创建成功');

    // 2. 创建用户详细信息表
    console.log('\n2. 创建 user_profiles 表...');
    const createUserProfilesSQL = `
      CREATE TABLE IF NOT EXISTS user_profiles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        display_name VARCHAR(100), -- 显示名称（个人网名、真实名称、公司名称）
        avatar_url TEXT, -- 头像URL
        company_name VARCHAR(200), -- 公司名称
        bio TEXT, -- 简介
        gap_certificate_url TEXT, -- GAP延伸检查公示图片
        fresh_cutting_url TEXT, -- 趁鲜切制证明图片
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createUserProfilesSQL);
    console.log('✓ user_profiles 表创建成功');

    // 3. 创建查询日志表
    console.log('\n3. 创建 query_logs 表...');
    const createQueryLogsSQL = `
      CREATE TABLE IF NOT EXISTS query_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        query_type VARCHAR(50), -- 查询类型（herb, xianxian, gap, collection）
        query_params JSONB, -- 查询参数
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createQueryLogsSQL);
    console.log('✓ query_logs 表创建成功');

    // 4. 创建支付记录表
    console.log('\n4. 创建 payment_records 表...');
    const createPaymentRecordsSQL = `
      CREATE TABLE IF NOT EXISTS payment_records (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL(10,2) NOT NULL, -- 金额
        payment_type VARCHAR(50), -- 支付类型（membership）
        payment_method VARCHAR(50), -- 支付方式（wechat）
        transaction_id VARCHAR(100), -- 交易号
        status VARCHAR(20) DEFAULT 'pending', -- pending, success, failed
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createPaymentRecordsSQL);
    console.log('✓ payment_records 表创建成功');

    // 5. 创建验证码表
    console.log('\n5. 创建 verification_codes 表...');
    const createVerificationCodesSQL = `
      CREATE TABLE IF NOT EXISTS verification_codes (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) NOT NULL,
        code VARCHAR(10) NOT NULL,
        type VARCHAR(20) DEFAULT 'register', -- register, login
        expires_at TIMESTAMP NOT NULL,
        used BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(createVerificationCodesSQL);
    console.log('✓ verification_codes 表创建成功');

    // 6. 创建索引
    console.log('\n6. 创建索引...');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_query_logs_user_id ON query_logs(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_query_logs_created_at ON query_logs(created_at)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_payment_records_user_id ON payment_records(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_verification_codes_phone ON verification_codes(phone)');
    console.log('✓ 索引创建成功');

    // 7. 插入管理员账号（手机号 18071101232）
    console.log('\n7. 检查管理员账号...');
    const checkAdmin = await pool.query('SELECT id FROM users WHERE phone = $1', ['18071101232']);
    if (checkAdmin.rows.length === 0) {
      await pool.query(`
        INSERT INTO users (phone, role, query_count)
        VALUES ('18071101232', 'admin', -1)
      `);
      console.log('✓ 管理员账号已创建（手机号：18071101232）');
    } else {
      console.log('✓ 管理员账号已存在');
    }

    console.log('\n✓ 所有表创建完成');

  } catch (error) {
    console.error('\n✗ 创建表失败:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

createTables().catch(console.error);
