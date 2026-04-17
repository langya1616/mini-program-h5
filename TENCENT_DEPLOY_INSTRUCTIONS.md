# 腾讯云云托管部署步骤

## 环境信息
- 环境ID: `yaotongbao-2geddp67391a1e3e`
- 服务名称: `yaotongbao-api`
- 端口: 3000

## 部署方式

### 方式一：使用腾讯云 CLI 部署（推荐）

#### 1. 安装腾讯云 CLI
```bash
# Windows
pip install tccli

# Mac
brew install tccli
```

#### 2. 配置密钥
```bash
tccli configure
# 输入您的腾讯云 SecretId 和 SecretKey
```

#### 3. 部署服务
```bash
# 创建并部署服务
tccli tcb CreateCloudBaseRunServerVersion \
  --EnvId yaotongbao-2geddp67391a1e3e \
  --ServerName yaotongbao-api \
  --ContainerPort 3000 \
  --Dockerfile "./Dockerfile" \
  --FlowRatio 100 \
  --Cpu 0.25 \
  --Mem 0.5 \
  --MinNum 0 \
  --MaxNum 5
```

### 方式二：控制台手动部署（更简单）

#### 步骤：

1. **登录腾讯云云开发控制台**
   - 访问 https://console.cloud.tencent.com/tcb
   - 选择环境 `yaotongbao-2geddp67391a1e3e`

2. **进入云托管**
   - 左侧菜单点击「云托管」
   - 点击「新建服务」

3. **创建服务**
   - 服务名称: `yaotongbao-api`
   - 勾选「允许公网访问」
   - 点击「提交」

4. **部署版本**
   - 点击「新建版本」
   - 上传方式: 选择「代码库」或「本地代码」
   - 如果选本地代码，上传项目根目录压缩包
   - Dockerfile 路径: `./Dockerfile`
   - 端口: `3000`
   - 流量配置: 100%
   - 点击「开始部署」

5. **配置环境变量**
   - 部署完成后，点击「服务配置」
   - 添加环境变量：
     ```
     SUPABASE_URL=postgresql://postgres:zB7MNcPCOD772wf8l3@cp-gutsy-sunup-8e4a20db.pg4.aidap-global.cn-beijing.volces.com:5432/postgres?sslmode=require&channel_binding=require
     WECHAT_APPID=wx5ce2828e2a25a41d
     WECHAT_SECRET=e8979d08870f1ecddb0cb16f559f8105
     NODE_ENV=production
     PORT=3000
     ```

6. **获取访问地址**
   - 部署成功后，在服务详情页可以看到「访问链接」
   - 格式如: `https://yaotongbao-api-xxx.gz.apigw.tencentcs.com`

## 部署后配置

### 1. 更新小程序域名
在微信公众平台添加云托管域名到：
- request合法域名
- uploadFile合法域名
- downloadFile合法域名

### 2. 测试 API
```bash
curl https://你的云托管域名/api/health
curl https://你的云托管域名/api/herbs/provinces
```

## 费用说明

云托管按实际使用量计费：
- CPU: 0.25核
- 内存: 0.5GB
- 最小实例: 0（无请求时不计费）
- 最大实例: 5

预估费用：每月约 10-30 元（根据访问量）
