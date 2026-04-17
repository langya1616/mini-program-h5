# 数据库数据导出 - JSON 格式

## 已导出的表数据

### 1. activities（展会活动）
- **文件**: `activities.json`
- **记录数**: 1
- **内容**: 中药材产业发展大会

### 2. expert_courses（专家课程）
- **文件**: `expert_courses.json`
- **记录数**: 19
- **内容**: 包括新版中药材GAP实施方式、中药/中药材/中药饮片之区别、中药材GAP内容详解等

### 3. market_prices（市场价格 - 样本）
- **文件**: `market_prices_sample.json`
- **记录数**: 20
- **内容**: 部分市场价格数据样本

### 4. tech_documents（技术资料）
- **文件**: `tech_documents.json`（标准 JSON） / `tech_documents_raw.json`（PostgreSQL map）
- **记录数**: 283
- **内容**: 技术资料文档信息，包括标题、文件名、文件URL、分类、作者、描述等

### 6. herbs（药材信息）
- **文件**: `herbs.json`（标准 JSON） / `herbs_raw.json`（PostgreSQL map）
- **记录数**: 576
- **内容**: 药材基础信息，包括名称、拼音、别名、分类、属性、描述、产地等

### 7. users（用户信息）
- **文件**: `users.json`
- **记录数**: 14
- **格式**: 标准 JSON 格式
- **内容**: 用户账户信息，包括手机号、角色、openid等

### 8. trading_posts（采销信息）
- **文件**: `trading_posts.json`
- **记录数**: 4
- **格式**: 标准 JSON 格式
- **内容**: 供应和求购信息，包括半夏、当归、黄芪、金银花等

### 9. market_prices（市场价格 - 完整版）
- **文件**: `market_prices.json`（标准 JSON） / `market_prices_raw.json`（PostgreSQL map）
- **记录数**: 152
- **内容**: 完整的市场价格数据，包括半夏、茯苓、黄精、黄连、天麻、当归、黄芪、党参、甘草、川芎、白芍、白术、丹参、柴胡、板蓝根、黄芩、金银花、枸杞、三七、白芷等

## 未导出的表

### 产业信息（实际为空）
- `industry_posts` - 0 条记录（表存在但无数据）
- `industry_comments` - 产业评论
- `industry_likes` - 产业点赞

### 其他系统表
- `knowledge_shares` - 知识分享
- `knowledge_stats` - 知识统计
- `knowledge_updates` - 知识更新
- `inquiries` - 询价信息
- `user_profiles` - 用户资料
- `favorites` - 收藏记录（0条）
- `stats` - 统计数据
- `quotes` - 报价
- `suggestions` - 建议反馈
- `payment_records` - 支付记录
- `verification_codes` - 验证码
- `collection_schemes` - 收藏方案
- `query_history` - 查询历史
- `query_logs` - 查询日志
- `tasks` - 任务
- `health_check` - 健康检查
- `popular_queries` - 热门查询
- 等等...

## 如何导出剩余数据

### 方法1：使用数据库管理工具（推荐）

1. **下载 pgAdmin 或 Navicat**
   - pgAdmin: https://www.pgadmin.org/
   - Navicat: https://www.navicat.com/

2. **连接数据库**
   ```
   主机: localhost
   端口: 5432
   用户: postgres
   密码: postgres
   数据库: postgres
   ```

3. **导出数据**
   - 右键点击表
   - 选择"导出数据"
   - 格式选择 JSON
   - 保存文件

### 方法2：使用 API 接口导出

在服务器部署后，可以通过 API 接口获取数据：

```javascript
// 导出技术资料
fetch('http://localhost:3000/api/tech-documents')
  .then(res => res.json())
  .then(data => {
    // data 就是完整的数据
    console.log(data);
  });
```

### 方法3：编写导出脚本

在有数据库访问权限的环境中运行：

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'postgres',
  port: 5432,
});

async function exportTable(tableName) {
  const result = await pool.query(`SELECT * FROM ${tableName}`);
  const data = {
    tableName,
    description: tableName,
    columns: result.fields.map(f => f.name),
    data: result.rows,
    count: result.rows.length
  };
  
  fs.writeFileSync(
    `${tableName}.json`,
    JSON.stringify(data, null, 2),
    'utf8'
  );
}

// 导出所有表
const tables = [
  'tech_documents',
  'trading_posts',
  'industry_posts',
  // ... 其他表名
];

tables.forEach(table => exportTable(table));
```

## 数据恢复

在新服务器上导入 JSON 数据：

```javascript
const { Pool } = require('pg');
const fs = require('fs');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'yaotongbao',
  password: 'your_password',
  port: 5432,
});

async function importTable(tableName) {
  const json = JSON.parse(fs.readFileSync(`${tableName}.json`, 'utf8'));
  
  for (const row of json.data) {
    const columns = Object.keys(row);
    const values = Object.values(row);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    
    await pool.query(
      `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`,
      values
    );
  }
}

// 导入所有表
const tables = ['activities', 'expert_courses', 'market_prices'];
tables.forEach(table => importTable(table));
```

## 数据统计

| 表名 | 已导出 | 完整记录数 | 标准JSON文件 | 原始文件 | 文件大小 |
|------|--------|-----------|-------------|---------|---------|
| activities | ✅ | 1 | activities.json | - | ~1KB |
| expert_courses | ✅ | 19 | expert_courses.json | - | ~13KB |
| tech_documents | ✅ | 283 | tech_documents.json | tech_documents_raw.json | ~208KB |
| herbs | ✅ | 576 | herbs.json | herbs_raw.json | ~109KB |
| market_prices | ✅ | 152 | market_prices.json | market_prices_raw.json | ~60KB |
| market_prices (样本) | ✅ | 20 | market_prices_sample.json | - | ~7KB |
| users | ✅ | 14 | users.json | - | ~4KB |
| trading_posts | ✅ | 4 | trading_posts.json | - | ~2KB |
| industry_posts | ✅ | 0 | 无数据 | - | - |
| favorites | ✅ | 0 | 无数据 | - | - |

### 文件总计
- **标准 JSON 文件**: 8 个
- **原始 map 文件**: 3 个（已转换）
- **总文件大小**: ~378KB

## 数据格式说明

### 标准 JSON 格式
可以直接导入数据库或程序使用，格式如下：
```json
[
  {
    "id": 1,
    "title": "标题",
    "content": "内容"
  }
]
```

### PostgreSQL map 格式
需要转换为标准 JSON 后才能使用，格式如下：
```
map[id:1 name:艾叶 origin:...]
```

**转换方法**：
使用项目提供的转换脚本：

```bash
node scripts/convert-postgres-map.js <输入文件> <输出文件>
```

示例：
```bash
# 转换技术资料
node scripts/convert-postgres-map.js tech_documents_raw.json tech_documents.json

# 转换药材信息
node scripts/convert-postgres-map.js herbs_raw.json herbs.json

# 转换市场价格
node scripts/convert-postgres-map.js market_prices_raw.json market_prices.json
```

转换后的文件为标准 JSON 格式，可以直接使用。

## 注意事项

1. **数据库连接**: 需要直接访问数据库才能导出完整数据
2. **数据格式**: JSON 格式便于程序处理，也便于手动编辑
3. **文件编码**: 所有 JSON 文件使用 UTF-8 编码
4. **数据验证**: 导入前请验证数据格式和完整性
5. **备份**: 导入前请先备份数据库

---

**更新时间**: 2026-04-14
**导出工具**: exec_sql
**存储格式**: JSON
