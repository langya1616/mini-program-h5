-- 修复 trading_posts 表的 status 字段问题
-- 注意：约束创建由平台迁移系统处理，本脚本仅修复现有数据

-- 1. 查看当前 status 字段的所有值
-- SELECT DISTINCT status FROM trading_posts;

-- 2. 更新任何无效的状态值为 'active'（仅保留 active 和 deleted）
UPDATE trading_posts 
SET status = 'active' 
WHERE status IS NULL 
   OR status = '' 
   OR status NOT IN ('active', 'deleted');

-- 3. 验证修复结果
-- SELECT DISTINCT status FROM trading_posts;
