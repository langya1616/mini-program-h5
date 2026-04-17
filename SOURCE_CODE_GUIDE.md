# 智链本草小程序 - 源代码包

## 📦 源代码包信息

- **文件名称**：yaoxieba-source-code.tar.gz
- **文件大小**：322 KB
- **包含内容**：完整的源代码（前端 + 后端）
- **下载链接**：http://115.191.1.173:8765/yaoxieba-source-code.tar.gz

## 📋 包含的文件

### 前端代码（src/）
- 页面文件
- 组件文件
- 样式文件
- 配置文件

### 后端代码（server/）
- API接口
- 数据库服务
- 业务逻辑

### 配置文件
- package.json - 依赖配置
- tsconfig.json - TypeScript配置
- project.config.json - 小程序配置
- .env.local - 环境变量
- README.md - 项目说明

## 🔧 如何使用

### 1. 下载源代码包

访问以下链接下载：
```
http://115.191.1.173:8765/yaoxieba-source-code.tar.gz
```

### 2. 解压文件

```bash
# Windows
使用 7-Zip 或 WinRAR 解压

# Mac/Linux
tar -xzf yaoxieba-source-code.tar.gz
```

### 3. 安装依赖

**前端依赖**：
```bash
cd <解压目录>
pnpm install
```

**后端依赖**：
```bash
cd server
pnpm install
```

### 4. 配置环境变量

编辑 `.env.local` 文件：
```
# 数据库配置
DB_HOST=your_database_host
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=yaoxieba

# 其他配置
NODE_ENV=development
```

### 5. 运行项目

**开发环境**：
```bash
# 启动前端和后端
pnpm dev
```

**生产环境**：
```bash
# 构建前端
pnpm build:weapp

# 启动后端
cd server
pnpm start
```

### 6. 上传到微信

1. 打开微信开发者工具
2. 导入项目（选择 `dist` 目录）
3. AppID: `wx5ce2828e2a25a41d`
4. 点击"上传"

## 📝 注意事项

1. **数据库**：需要 PostgreSQL 数据库，需要自行配置
2. **后端服务**：需要部署到外网可访问的服务器
3. **HTTPS**：微信小程序必须使用 HTTPS 请求
4. **域名**：需要配置域名并在微信公众平台上添加

## 🚨 重要提示

**这个源代码包不包含**：
- 数据库数据（需要自己导入或配置）
- 部署好的后端服务（需要自己部署）
- 域名和HTTPS配置（需要自己配置）

**您需要**：
1. 找技术人员帮忙部署后端服务
2. 配置数据库
3. 配置域名和HTTPS
4. 在微信公众平台上配置服务器域名

## 💡 建议

如果您不会部署，建议：
1. 找小程序开发公司
2. 或者找熟悉云服务的技术人员
3. 直接把源代码交给专业人士部署

---

**下载链接：http://115.191.1.173:8765/yaoxieba-source-code.tar.gz**
