-- 完整数据库表结构导出
-- 导出时间: 2026-04-14
-- 数据库: postgres

-- 1. 用户表
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  openid VARCHAR(255) UNIQUE NOT NULL,
  nickname VARCHAR(100),
  avatar_url TEXT,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. 专家课程表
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

-- 3. 活动表
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  image_url TEXT,
  link_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. 市场价格表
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

-- 5. 技术资料表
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

-- 6. 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  item_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_type, item_id)
);

-- 7. 统计表
CREATE TABLE IF NOT EXISTS stats (
  id SERIAL PRIMARY KEY,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(item_type, item_id)
);

-- 8. 产业信息表
CREATE TABLE IF NOT EXISTS industry_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  content TEXT,
  category VARCHAR(50),
  images JSONB,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. 产业评论表
CREATE TABLE IF NOT EXISTS industry_comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES industry_posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. 产业点赞表
CREATE TABLE IF NOT EXISTS industry_likes (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES industry_posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(post_id, user_id)
);

-- 11. 采销信息表
CREATE TABLE IF NOT EXISTS trading_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  type VARCHAR(20) NOT NULL, -- 'buy' or 'sell'
  herb_name VARCHAR(100),
  quantity VARCHAR(100),
  price DECIMAL(10, 2),
  location VARCHAR(100),
  contact VARCHAR(100),
  images JSONB,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12. 询价表
CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  herb_name VARCHAR(100) NOT NULL,
  spec VARCHAR(100),
  quantity VARCHAR(100),
  requirement TEXT,
  contact VARCHAR(100),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. 药材信息表
CREATE TABLE IF NOT EXISTS herbs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  spec VARCHAR(100),
  description TEXT,
  images JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 14. 报价表
CREATE TABLE IF NOT EXISTS quotes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  herb_name VARCHAR(100) NOT NULL,
  spec VARCHAR(100),
  price DECIMAL(10, 2) NOT NULL,
  market VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. 知识分享表
CREATE TABLE IF NOT EXISTS knowledge_shares (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  title VARCHAR(500) NOT NULL,
  file_name VARCHAR(500),
  file_url TEXT,
  type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. 知识统计表
CREATE TABLE IF NOT EXISTS knowledge_stats (
  id SERIAL PRIMARY KEY,
  item_type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(item_type, item_id)
);

-- 17. 知识更新表
CREATE TABLE IF NOT EXISTS knowledge_updates (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  item_id VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 18. 建议反馈表
CREATE TABLE IF NOT EXISTS suggestions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 19. 收藏方案表
CREATE TABLE IF NOT EXISTS collection_schemes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  name VARCHAR(200) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 20. 专家文章表
CREATE TABLE IF NOT EXISTS expert_articles (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  url TEXT NOT NULL,
  author VARCHAR(100),
  source VARCHAR(100), -- 药谷, 采药翁, 赛柏蓝, 猎药人
  publish_date DATE,
  summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 21. GAP 基地表
CREATE TABLE IF NOT EXISTS gap_bases (
  id SERIAL PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  herb_name VARCHAR(100),
  location VARCHAR(200),
  area VARCHAR(100),
  company VARCHAR(200),
  contact VARCHAR(100),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 22. 用户资料表
CREATE TABLE IF NOT EXISTS user_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  real_name VARCHAR(100),
  phone VARCHAR(20),
  company VARCHAR(200),
  position VARCHAR(100),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 23. 验证码表
CREATE TABLE IF NOT EXISTS verification_codes (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  code VARCHAR(10) NOT NULL,
  type VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);

-- 24. 支付记录表
CREATE TABLE IF NOT EXISTS payment_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  order_id VARCHAR(100) UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 25. 药典文件表
CREATE TABLE IF NOT EXISTS pharmacopoeia_files (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  file_name VARCHAR(500) NOT NULL,
  file_url TEXT NOT NULL,
  category VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 26. 热门查询表
CREATE TABLE IF NOT EXISTS popular_queries (
  id SERIAL PRIMARY KEY,
  query VARCHAR(200) NOT NULL,
  count INTEGER DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(query)
);

-- 27. 查询历史表
CREATE TABLE IF NOT EXISTS query_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  query VARCHAR(200) NOT NULL,
  result_count INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 28. 查询日志表
CREATE TABLE IF NOT EXISTS query_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  query VARCHAR(200) NOT NULL,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 29. 任务表
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  params JSONB,
  result JSONB,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 30. 健康检查表
CREATE TABLE IF NOT EXISTS health_check (
  id SERIAL PRIMARY KEY,
  service VARCHAR(100) NOT NULL,
  status VARCHAR(20) DEFAULT 'ok',
  message TEXT,
  checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 31. 仙仙公司表
CREATE TABLE IF NOT EXISTS xianxian_companies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(500) NOT NULL,
  location VARCHAR(200),
  contact VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 32. 仙仙药材表
CREATE TABLE IF NOT EXISTS xianxian_herbs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  spec VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 33. 仙仙官方药材表
CREATE TABLE IF NOT EXISTS xianxian_official_herbs (
  id SERIAL PRIMARY KEY,
  herb_id INTEGER REFERENCES xianxian_herbs(id),
  official_name VARCHAR(100) NOT NULL,
  latin_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 34. 仙仙药材目录表
CREATE TABLE IF NOT EXISTS xianxian_herb_catalog (
  id SERIAL PRIMARY KEY,
  herb_id INTEGER REFERENCES xianxian_herbs(id),
  category VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 35. 药材生产表
CREATE TABLE IF NOT EXISTS herb_productions (
  id SERIAL PRIMARY KEY,
  herb_name VARCHAR(100) NOT NULL,
  location VARCHAR(200),
  area VARCHAR(100),
  yield DECIMAL(10, 2),
  quality_grade VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 36. 药事批次表
CREATE TABLE IF NOT EXISTS yaoxie_batches (
  id SERIAL PRIMARY KEY,
  batch_name VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 37. 药事项目表
CREATE TABLE IF NOT EXISTS yaoxie_items (
  id SERIAL PRIMARY KEY,
  batch_id INTEGER REFERENCES yaoxie_batches(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  content TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
