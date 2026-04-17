-- 数据库初始化SQL
-- 创建数据库
CREATE DATABASE IF NOT EXISTS yaotongbao;

-- 使用数据库
\c yaotongbao;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  openid VARCHAR(255) UNIQUE NOT NULL,
  nickname VARCHAR(100),
  avatar_url TEXT,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建专家课程表
CREATE TABLE IF NOT EXISTS expert_courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  file_name VARCHAR(500) NOT NULL,
  file_url TEXT NOT NULL,
  author VARCHAR(100),
  category VARCHAR(50) DEFAULT 'course',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建活动表
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  image_url TEXT,
  link_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建市场行情表
CREATE TABLE IF NOT EXISTS market_prices (
  id SERIAL PRIMARY KEY,
  herb_name VARCHAR(100) NOT NULL,
  spec VARCHAR(100),
  market VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  price_type VARCHAR(20) DEFAULT 'market',
  unit VARCHAR(20) DEFAULT '元/公斤',
  crawl_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建技术资料表
CREATE TABLE IF NOT EXISTS tech_documents (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  file_name VARCHAR(500) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  category VARCHAR(50),
  author VARCHAR(100),
  description TEXT,
  download_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  item_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_type, item_id)
);

-- 创建统计表
CREATE TABLE IF NOT EXISTS stats (
  id SERIAL PRIMARY KEY,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(item_type, item_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_users_openid ON users(openid);
CREATE INDEX IF NOT EXISTS idx_market_prices_herb ON market_prices(herb_name);
CREATE INDEX IF NOT EXISTS idx_market_prices_date ON market_prices(crawl_date);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_item ON favorites(item_type, item_id);

-- 插入初始数据
INSERT INTO activities (title, image_url, link_url) VALUES
('中药材产业发展大会', '/api/files/uploads/activity-bd0c4074-7070-4032-b578-5fecbf7b2b03.png', 'https://mp.weixin.qq.com/s/vnQdCeiAWqsDxqHC8K2bKA')
ON CONFLICT DO NOTHING;
