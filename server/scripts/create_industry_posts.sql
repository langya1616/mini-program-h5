-- 产业链合作信息表
CREATE TABLE IF NOT EXISTS industry_posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  category VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  company_name VARCHAR(200),
  contact_name VARCHAR(100) NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_industry_posts_category ON industry_posts(category);
CREATE INDEX IF NOT EXISTS idx_industry_posts_status ON industry_posts(status);
CREATE INDEX IF NOT EXISTS idx_industry_posts_created_at ON industry_posts(created_at DESC);

-- 添加注释
COMMENT ON TABLE industry_posts IS '产业链合作信息表';
COMMENT ON COLUMN industry_posts.category IS '分类：fertilizer(肥料农药)、machinery(农机农资)、testing(检验检测)、service(三方服务)、tech(技术支撑)';
