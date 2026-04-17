-- 为 user_profiles 表添加 user_type 字段
ALTER TABLE user_profiles
ADD COLUMN IF NOT EXISTS user_type VARCHAR(50);

-- 添加注释
COMMENT ON COLUMN user_profiles.user_type IS '用户类型：中药材种植/加工、饮片企业、成药企业、贸易商、科研院所、高校、行政部门、检测机构、技术服务方、农资供应商、农机设备商、农服中心、产业平台商';
