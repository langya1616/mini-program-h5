# Railway 部署步骤（详细版）

## 第一步：创建 GitHub 账号（如果没有）

1. 访问 https://github.com
2. 点击 "Sign up" 注册
3. 填写邮箱、密码、用户名
4. 验证邮箱

---

## 第二步：创建 GitHub 仓库

1. 登录 GitHub
2. 点击右上角 **"+"** → **"New repository"**
3. 填写信息：
   - Repository name: `yaotongbao`
   - Description: `药通宝小程序后端服务`
   - 选择 **Private**（私有仓库）
4. 点击 **"Create repository"**

---

## 第三步：推送代码到 GitHub

创建仓库后，GitHub 会显示一些命令。**忽略它们**，按下面步骤操作：

### 3.1 在 GitHub 仓库页面找到 HTTPS 地址

格式类似：`https://github.com/你的用户名/yaotongbao.git`

### 3.2 告诉我这个地址

把 HTTPS 地址发给我，格式如：
```
https://github.com/xxx/yaotongbao.git
```

我会帮你推送代码。

---

## 第四步：注册 Railway 账号

1. 访问 https://railway.app
2. 点击 **"Start a New Project"**
3. 选择 **"Login with GitHub"**
4. 授权 Railway 访问你的 GitHub

---

## 第五步：部署项目到 Railway

1. 在 Railway 点击 **"New Project"**
2. 选择 **"Deploy from GitHub repo"**
3. 选择 `yaotongbao` 仓库
4. 点击 **"Deploy Now"**

---

## 第六步：配置环境变量

部署开始后，点击项目进入详情页：

1. 点击 **"Variables"** 标签
2. 点击 **"Raw Editor"**
3. 粘贴以下内容：

```
SUPABASE_URL=postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require
WECHAT_APPID=wx5ce2828e2a25a41d
WECHAT_SECRET=e8979d08870f1ecddb0cb16f559f8105
NODE_ENV=production
PORT=3000
```

4. 点击 **"Update"**
5. Railway 会自动重新部署

---

## 第七步：获取域名

1. 点击 **"Settings"** 标签
2. 滚动到 **"Domains"** 部分
3. 点击 **"Generate Domain"**
4. Railway 会生成一个域名，如：`yaotongbao.up.railway.app`

---

## 第八步：更新微信小程序域名

1. 登录 https://mp.weixin.qq.com
2. 进入 **开发 → 开发管理 → 开发设置 → 服务器域名**
3. 添加 Railway 域名到：
   - request合法域名
   - uploadFile合法域名
   - downloadFile合法域名

---

## 📝 需要您提供的信息

请告诉我：
1. **您是否有 GitHub 账号？**
2. **如果有，请创建仓库后把 HTTPS 地址发给我**

格式：`https://github.com/你的用户名/仓库名.git`

我会帮您推送代码。
