# 小程序上传指南

## 方式一：微信开发者工具（手动上传）

1. 下载 `dist` 目录
2. 打开微信开发者工具，导入项目
3. 点击「上传」按钮
4. 登录微信公众平台提交审核

## 方式二：命令行自动上传（推荐）

### 首次配置

#### 步骤 1：获取上传密钥

1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 进入「开发 → 开发设置 → 小程序代码上传」
3. 点击「生成」下载密钥文件
4. 将密钥文件保存为 `scripts/private.key`

#### 步骤 2：配置 IP 白名单

在「开发 → 开发设置 → 小程序代码上传」中：
- **方案 A**：关闭白名单校验（推荐，无需维护 IP 列表）
- **方案 B**：添加服务器 IP 到白名单

### 执行上传

```bash
# 构建小程序
pnpm build:weapp

# 上传小程序（默认描述）
pnpm upload:weapp

# 上传小程序（自定义描述）
node scripts/upload.js "修复涨跌幅显示问题"
```

### 上传成功后

1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 进入「管理 → 版本管理」
3. 查看开发版本，设置为体验版测试
4. 测试通过后，点击「提交审核」

---

## 常见问题

### 上传失败：private key not found

**原因**：未配置上传密钥

**解决**：按照上述步骤 1 下载并保存密钥文件

### 上传失败：ip not in whitelist

**原因**：IP 白名单未配置当前服务器 IP

**解决**：关闭白名单校验，或将当前 IP 添加到白名单

### 如何查看当前 IP

```bash
curl -s ifconfig.me
```

---

## CI/CD 自动化部署（进阶）

如需实现代码推送后自动上传，可配置 GitHub Actions：

```yaml
# .github/workflows/deploy.yml
name: Deploy Mini Program

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: pnpm/action-setup@v2
        with:
          version: 9
          
      - run: pnpm install
      - run: pnpm build:weapp
      
      - name: Upload to WeChat
        env:
          MINI_PROGRAM_PRIVATE_KEY: ${{ secrets.MINI_PROGRAM_PRIVATE_KEY }}
        run: |
          echo "$MINI_PROGRAM_PRIVATE_KEY" > scripts/private.key
          pnpm upload:weapp "自动部署 ${{ github.sha }}"
```

需要在 GitHub 仓库的 Secrets 中添加 `MINI_PROGRAM_PRIVATE_KEY`。
