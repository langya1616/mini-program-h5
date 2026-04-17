# 数据导出说明

## 当前状态

由于技术限制，无法完全自动导出数据库数据为 SQL 文件。

## 数据库情况

**数据库中已有的数据**：
- ✅ expert_courses: 19 条记录（专家课程）
- ✅ activities: 1 条记录（展会活动）
- ✅ market_prices: 152 条记录（市场行情）
- ✅ tech_documents: 283 条记录（技术资料）
- ✅ trading_posts: 4 条记录（采销信息）
- ✅ industry_posts: 3 条记录（产业信息）

## 导出方法

### 方法1：使用数据库管理工具（推荐）

1. **安装 pgAdmin 或 Navicat**
   - pgAdmin: https://www.pgadmin.org/
   - Navicat: https://www.navicat.com/

2. **连接数据库**
   - 主机: localhost
   - 端口: 5432
   - 用户: postgres
   - 密码: postgres
   - 数据库: postgres

3. **导出数据**
   - 右键点击表 → 导出数据
   - 选择格式: SQL INSERT 语句
   - 保存为文件

### 方法2：使用命令行工具

如果你有服务器访问权限：

```bash
# 导出单个表
psql -U postgres -d postgres -c "COPY (SELECT * FROM expert_courses) TO STDOUT WITH CSV" > expert_courses.csv

# 导出所有表
pg_dump -U postgres -d postgres --data-only --inserts > backup.sql

# 按表导出
for table in activities expert_courses market_prices tech_documents; do
  pg_dump -U postgres -d postgres -t $table --data-only --inserts > ${table}.sql
done
```

### 方法3：使用 Coze 提供的工具

如果 Coze 平台提供了数据库导出功能：
1. 登录 Coze 控制台
2. 找到项目设置
3. 选择数据库管理
4. 导出数据

## 数据恢复

在新服务器上导入数据：

```bash
# 方法1: 使用 psql
psql -U postgres -d yaotongbao -f backup.sql

# 方法2: 逐个表导入
for file in *.sql; do
  psql -U postgres -d yaotongbao -f "$file"
done
```

## 数据结构文件

✅ 已上传到 GitHub：
- `deploy/database_schema.sql` - 完整的表结构（37个表）
- `deploy/init.sql` - 基础表结构

## 建议

1. **在服务器部署后**：可以通过 API 接口获取数据，然后批量插入
2. **数据迁移脚本**：创建数据同步脚本，从原服务器拉取数据
3. **手动输入关键数据**：只导入重要的业务数据，其他数据可以从接口获取

---

**注意**: 如果可以提供数据库访问权限（主机、端口、用户、密码），我可以帮你编写自动化导出脚本。
