# 药通宝后端服务部署指南

## 🚀 快速部署方案（推荐）

### 方案A：Railway（最简单，有免费额度）

**优点**：
- 免费额度每月500小时
- 自动从GitHub部署
- 提供HTTPS域名
- 无需服务器运维

**步骤**：

#### 1. 准备GitHub仓库
```bash
# 在项目根目录执行
git init
git add .
git commit -m "准备部署"
```

#### 2. 推送到GitHub
- 登录 github.com 创建新仓库
- 推送代码到GitHub

#### 3. 部署到Railway
1. 访问 https://railway.app
2. 用GitHub账号登录
3. 点击 "New Project"
4. 选择 "Deploy from GitHub repo"
5. 选择您的仓库
6. 配置环境变量：
   ```
   SUPABASE_URL=postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require
   WECHAT_APPID=wx5ce2828e2a25a41d
   WECHAT_SECRET=e8979d08870f1ecddb0cb16f559f8105
   NODE_ENV=production
   ```
7. 点击 "Deploy"

#### 4. 获取域名
Railway会自动分配一个域名，如：`xxx.up.railway.app`

---

### 方案B：Render（也有免费额度）

**步骤类似Railway**：
1. 访问 https://render.com
2. 用GitHub登录
3. 创建新的Web Service
4. 连接GitHub仓库
5. 配置：
   - Build Command: `cd server && npm install && npm run build`
   - Start Command: `cd server && node dist/main.js`
6. 添加环境变量
7. 部署

---

### 方案C：腾讯云/阿里云服务器

**费用**：约50-100元/月

**步骤**：

#### 1. 购买云服务器
- 配置：1核2G即可
- 系统：Ubuntu 22.04
- 带宽：1-3Mbps

#### 2. 连接服务器
```bash
ssh root@你的服务器IP
```

#### 3. 安装环境
```bash
# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装PM2（进程管理）
npm install -g pm2
```

#### 4. 上传代码
方式1：使用Git
```bash
git clone 你的仓库地址
cd 项目目录/server
npm install
npm run build
```

方式2：使用SCP上传
```bash
# 在本地执行
scp -r server root@服务器IP:/root/yaotongbao
```

#### 5. 配置环境变量
```bash
cd /root/yaotongbao/server
nano .env
# 粘贴环境变量内容
```

#### 6. 启动服务
```bash
pm2 start dist/main.js --name yaotongbao-api
pm2 save
pm2 startup
```

#### 7. 配置Nginx（可选，用于HTTPS）
```bash
apt install nginx
nano /etc/nginx/sites-available/api.conf
```

配置内容：
```nginx
server {
    listen 80;
    server_name 你的域名;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 📝 部署后的配置

### 1. 更新微信小程序域名

部署完成后，在微信公众平台添加新域名：

**位置**：开发 → 开发管理 → 开发设置 → 服务器域名

添加到以下三类：
- request合法域名
- uploadFile合法域名
- downloadFile合法域名

**域名格式**：
- Railway: `https://xxx.up.railway.app`
- Render: `https://xxx.onrender.com`
- 自有服务器: `https://你的域名` 或 `http://服务器IP:3000`

### 2. 更新小程序代码中的域名

如果新域名与当前域名不同，需要修改：
- `src/network.ts` 中的域名配置

---

## 🔍 验证部署成功

部署完成后，测试API是否正常：

```bash
# 健康检查
curl https://你的域名/api/health

# 药材查询
curl https://你的域名/api/herbs/provinces

# 采销信息
curl https://你的域名/api/trading/posts-v2
```

---

## 💡 推荐

**新手推荐**：Railway 或 Render（免费、简单、无需运维）

**长期稳定**：腾讯云/阿里云服务器（可控性强、性能稳定）

---

## 需要我帮您准备什么？

1. 如果选择Railway/Render，我可以帮您打包代码
2. 如果选择云服务器，我可以帮您生成部署脚本
3. 或者您有其他偏好？
