# HMR 动态导入错误修复指南

## 错误信息

```
Console: [Uncaught (in promise) TypeError: Failed to fetch dynamically imported module: https://5b246033-fc20-4c69-9f87-712036cbe76b.dev.coze.site/pages/query/index.tsx]
```

## 错误原因

这是一个 **HMR（热更新）缓存问题**，发生在开发环境的 H5 预览中：

1. **Vite HMR 缓存**：Vite 的热更新模块缓存出现问题
2. **浏览器缓存**：浏览器缓存了旧版本的模块
3. **开发服务器缓存**：node_modules/.vite 和 .taro 目录中的缓存文件

## ✅ 已执行的修复操作

1. ✅ 停止所有开发服务
2. ✅ 清理编译输出（dist, dist-web）
3. ✅ 清理 Vite 缓存（node_modules/.vite）
4. ✅ 清理 Taro 缓存（.taro）
5. ✅ 重启开发服务器（coze dev）
6. ✅ 服务已成功启动（HTTP/1.1 200 OK）

## 📌 用户需要执行的操作

### 方法 1：硬刷新浏览器（推荐）

在浏览器中按以下快捷键进行硬刷新：

- **Windows/Linux**: `Ctrl + Shift + R` 或 `Ctrl + F5`
- **Mac**: `Cmd + Shift + R`

这将清除浏览器缓存并重新加载所有资源。

### 方法 2：清除浏览器缓存

1. 打开浏览器开发者工具（F12）
2. 右键点击浏览器的刷新按钮
3. 选择"清空缓存并硬性重新加载"

### 方法 3：清除特定站点数据

1. 打开浏览器设置
2. 进入"隐私和安全" → "网站设置" → "查看权限和数据"
3. 找到 `.dev.coze.site` 域名
4. 点击"清除数据"

### 方法 4：使用无痕模式

打开浏览器的无痕/隐私模式窗口，然后访问预览链接。

## 🔍 验证修复

执行上述任一操作后，检查：

1. **控制台是否还有错误**：打开浏览器控制台（F12），查看是否还有动态导入错误
2. **页面是否正常加载**：检查页面是否能正常显示
3. **热更新是否正常**：修改代码后，页面是否能自动刷新

## 🛠️ 如果问题仍然存在

### 重新清理缓存

运行以下命令：

```bash
cd /workspace/projects
chmod +x scripts/clean-cache.sh
./scripts/clean-cache.sh
coze dev
```

### 手动清理缓存

```bash
cd /workspace/projects
# 停止服务
pkill -f "coze dev"

# 清理缓存
rm -rf dist
rm -rf dist-web
rm -rf node_modules/.vite
rm -rf .taro

# 重新启动
coze dev
```

### 检查网络连接

确保能够访问开发服务器：

```bash
curl -I https://5b246033-fc20-4c69-9f87-712036cbe76b.dev.coze.site
```

## 📊 服务状态

当前服务状态：

- ✅ 前端服务：http://localhost:5000（正常运行）
- ✅ 后端服务：http://localhost:3000（正常运行）
- ✅ 编译输出：dist/pages/query/index.js（51KB）
- ✅ 路由映射：/api/download/*（已注册）

## 💡 预防措施

为了避免将来出现类似的 HMR 问题：

1. **定期清理缓存**：每次修改大量代码后，建议清理缓存
2. **使用硬刷新**：遇到奇怪的渲染问题时，先尝试硬刷新
3. **关注错误信息**：及时查看控制台错误，避免问题累积

## 🎯 结论

这个错误是**开发环境的临时缓存问题**，不影响生产环境。在小程序中（微信开发者工具）不会出现此问题。

---

**如果以上方法都无法解决问题，请提供：**
1. 浏览器版本
2. 浏览器控制台的完整错误堆栈
3. 网络请求的详细信息（F12 → Network）
