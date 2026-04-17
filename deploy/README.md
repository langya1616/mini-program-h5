# 药通宝项目部署指南

## 服务器信息

- IP: 47.239.83.149
- 用户: root
- 密码: Aa12345678
- 项目路径: /www/wwwroot/yaotongbao

## 部署文件说明

deploy/ 目录下包含以下文件：

1. `.env` - 环境配置文件
2. `init.sql` - 数据库初始化SQL
3. `ecosystem.config.js` - PM2配置文件
4. `deploy.sh` - 自动部署脚本
5. `nginx.conf` - Nginx配置文件

## 部署步骤

### 第一步：上传项目文件

使用 FTP 工具（FileZilla）上传整个项目文件夹到服务器：
- 主机: 47.97.27.14
- 端口: 21
- 用户: yaotongbao
- 密码: EKe4aNyeE27N
- 目标路径: /www/wwwroot/yaotongbao

或者使用 SCP 命令：
```bash
scp -r /path/to/project/* root@47.239.83.149:/www/wwwroot/yaotongbao/
```

### 第二步：SSH 连接服务器

```bash
ssh root@47.239.83.149
# 密码: Aa12345678

cd /www/wwwroot/yaotongbao
```

### 第三步：安装依赖和构建

执行自动部署脚本：
```bash
chmod +x deploy/deploy.sh
bash deploy/deploy.sh
```

或者手动执行：
```bash
# 安装依赖
pnpm install

# 构建前端
pnpm build:web

# 构建后端
pnpm build:server
```

### 第四步：初始化数据库

如果是首次部署，需要初始化数据库：

```bash
# 方式1: 使用 psql 命令
psql -U postgres -f deploy/init.sql

# 方式2: 进入 psql 命令行
psql -U postgres
\i deploy/init.sql
\q
```

如果需要修改数据库密码，请编辑 `.env` 文件中的 `DATABASE_URL`。

### 第五步：配置环境变量

```bash
# 复制环境配置
cp deploy/.env .env

# 根据实际情况修改配置
vi .env
```

需要修改的内容：
- `DATABASE_URL` - 数据库连接字符串
- `JWT_SECRET` - JWT密钥（建议修改为随机字符串）
- 其他配置项根据需要修改

### 第六步：启动服务

```bash
# 使用 PM2 启动
pm2 start deploy/ecosystem.config.js

# 查看服务状态
pm2 status

# 查看日志
pm2 logs yaotongbao-api

# 保存PM2配置
pm2 save

# 设置开机自启
pm2 startup
```

### 第七步：配置 Nginx

```bash
# 复制 Nginx 配置文件
cp deploy/nginx.conf /www/server/panel/vhost/nginx/yaotongbao.conf

# 重载 Nginx
nginx -t
nginx -s reload
# 或者在宝塔面板中重载配置
```

### 第八步：访问测试

- 后端 API: http://47.239.83.149:3000
- H5 前端: http://47.239.83.149:5000 或 http://47.239.83.149

## 常用命令

### PM2 命令
```bash
pm2 status                    # 查看服务状态
pm2 logs yaotongbao-api       # 查看日志
pm2 restart yaotongbao-api    # 重启服务
pm2 stop yaotongbao-api       # 停止服务
pm2 delete yaotongbao-api     # 删除服务
```

### 数据库命令
```bash
psql -U postgres              # 进入数据库
\l                           # 列出所有数据库
\c yaotongbao                # 切换数据库
\d                           # 列出所有表
\q                           # 退出数据库
```

### 日志查看
```bash
# PM2 日志
pm2 logs yaotongbao-api

# 应用日志
tail -f /www/wwwroot/yaotongbao/logs/out.log
tail -f /www/wwwroot/yaotongbao/logs/err.log
```

## 故障排查

### 1. 服务无法启动
```bash
# 查看详细错误日志
pm2 logs yaotongbao-api --lines 100

# 检查端口占用
netstat -tlnp | grep 3000
```

### 2. 数据库连接失败
```bash
# 检查 PostgreSQL 是否运行
systemctl status postgresql

# 测试数据库连接
psql -U postgres -c "SELECT version();"
```

### 3. 前端无法访问
```bash
# 检查构建文件是否存在
ls -la /www/wwwroot/yaotongbao/dist/web

# 检查 Nginx 配置
nginx -t
```

## 注意事项

1. **数据库密码**: 请务必修改 `.env` 中的数据库密码
2. **JWT密钥**: 请修改为随机字符串
3. **防火墙**: 确保服务器防火墙开放 3000、5000、80、443 端口
4. **域名**: 如果使用域名，请确保 DNS 解析正确
5. **HTTPS**: 建议配置 SSL 证书（宝塔面板可一键申请）

## 技术支持

如有问题，请检查：
1. PM2 日志: `pm2 logs yaotongbao-api`
2. 应用日志: `/www/wwwroot/yaotongbao/logs/`
3. Nginx 日志: `/www/wwwlogs/`

---

**部署时间**: 2026-04-14
**版本**: v1.0.12
