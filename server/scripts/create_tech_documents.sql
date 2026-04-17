-- 创建技术资料表
CREATE TABLE IF NOT EXISTS tech_documents (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  file_url VARCHAR(500),
  file_name VARCHAR(200),
  file_size VARCHAR(50),
  file_type VARCHAR(20),
  download_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_tech_documents_status ON tech_documents(status);
CREATE INDEX IF NOT EXISTS idx_tech_documents_created_at ON tech_documents(created_at);

-- 插入示例数据
INSERT INTO tech_documents (title, description, file_name, file_size, file_type, download_count, created_at) VALUES
('中药材种植技术规范', '详细介绍中药材的标准化种植流程和技术要求，包括土壤准备、播种、施肥、病虫害防治等环节', '中药材种植技术规范.pdf', '2.5MB', 'pdf', 128, '2025-03-15'),
('药材质量检测标准', '药材质量检测的国家标准和操作方法，涵盖外观检查、理化指标、重金属检测等内容', '药材质量检测标准.pdf', '1.8MB', 'pdf', 96, '2025-03-10'),
('GAP认证申请指南', '中药材GAP认证申请流程、所需材料清单及注意事项', 'GAP认证申请指南.pdf', '3.2MB', 'pdf', 75, '2025-03-05'),
('趁鲜切制工艺规范', '中药材趁鲜切制的工艺流程、设备要求和质控标准', '趁鲜切制工艺规范.pdf', '1.5MB', 'pdf', 62, '2025-03-01')
ON CONFLICT DO NOTHING;
