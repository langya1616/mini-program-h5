# 药事吧项目代码包

## 文件信息

- **文件名**: yaoxieba-project.tar.gz
- **大小**: 38MB
- **文件数**: 596 个文件
- **创建时间**: 2026-04-14

## 包含内容

### 已包含的目录和文件

✅ **src/** - 前端源代码（Taro + React）
✅ **server/** - 后端源代码（NestJS）
✅ **scripts/** - 数据处理脚本
✅ **assets/** - 静态资源（TabBar 图标等）
✅ **package.json** - 项目依赖配置
✅ **tsconfig.json** - TypeScript 配置
✅ **design_guidelines.md** - 设计指南
✅ **README.md** - 项目说明文档
✅ **.env.local** - 环境配置

### 已排除的目录和文件

❌ **node_modules/** - 依赖包（可通过 npm/pnpm 安装）
❌ **.git/** - Git 版本控制
❌ **dist/** - 编译输出文件
❌ **server/dist/** - 后端编译输出
❌ **.next/** - Next.js 缓存
❌ **.cache/** - 缓存文件
❌ **.turbo/** - Turbo 缓存
❌ **tmp/** - 临时文件
❌ **assets/uploads/** - 上传的文件（用户上传的图片等）

## 解压方法

### Linux/macOS

```bash
tar -xzf yaoxieba-project.tar.gz
```

### Windows

使用 WinRAR、7-Zip 或其他解压缩工具解压。

## 安装和运行

### 1. 解压文件

```bash
tar -xzf yaoxieba-project.tar.gz
cd projects
```

### 2. 安装依赖

```bash
pnpm install
```

如果未安装 pnpm：
```bash
npm install -g pnpm
```

### 3. 配置环境变量

复制并编辑 `.env.local`：
```bash
cp .env.local .env
# 根据实际情况修改 .env 文件
```

### 4. 启动开发服务器

```bash
pnpm dev
```

前端服务：http://localhost:5000
后端服务：http://localhost:3000

### 5. 构建生产版本

```bash
# 构建 H5 版本
pnpm build:web

# 构建微信小程序版本
pnpm build:weapp

# 构建抖音小程序版本
pnpm build:tt
```

## 技术栈

### 前端
- Taro 3.x - 跨端框架
- React 18 - UI 框架
- Tailwind CSS - 样式框架
- TypeScript - 类型系统
- lucide-react-taro - 图标库

### 后端
- NestJS 10.x - Node.js 框架
- PostgreSQL - 数据库
- Supabase - 数据托管
- Prisma - ORM 工具

## 项目结构

```
projects/
├── src/                    # 前端源代码
│   ├── pages/             # 页面组件
│   ├── components/        # 通用组件
│   ├── utils/             # 工具函数
│   ├── types/             # 类型定义
│   └── assets/            # 静态资源
├── server/                # 后端源代码
│   ├── src/               # 源代码
│   │   ├── auth/          # 认证模块
│   │   ├── knowledge/     # 知识库模块
│   │   ├── market/        # 行情模块
│   │   └── files/         # 文件服务模块
│   └── scripts/           # 数据脚本
├── scripts/               # 项目脚本
├── package.json           # 依赖配置
└── tsconfig.json          # TypeScript 配置
```

## 注意事项

1. **数据库配置**：项目使用 PostgreSQL，需要配置数据库连接
2. **对象存储**：文件存储使用对象存储服务，需要配置相关参数
3. **API 密钥**：如需使用第三方服务，需要在 `.env` 中配置相应的 API 密钥
4. **依赖安装**：首次运行需要安装所有依赖，可能需要几分钟时间
5. **数据迁移**：如果需要使用现有数据，需要导入数据库备份

## 常见问题

### 1. 安装依赖失败

如果 `pnpm install` 失败，尝试：
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### 2. 构建失败

如果构建失败，检查：
- Node.js 版本是否 >= 18.0.0
- pnpm 版本是否 >= 8.0.0
- 是否所有依赖都已正确安装

### 3. 数据库连接失败

检查 `.env` 文件中的数据库配置是否正确：
```
DATABASE_URL=postgresql://user:password@host:port/database
```

## 联系支持

如有问题，请查看项目文档或联系开发团队。

---

**生成时间**: 2026-04-14
**版本**: v1.0.12
