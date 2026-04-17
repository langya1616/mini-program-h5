#!/bin/bash

# 清理开发环境缓存脚本
# 用于修复 HMR（热更新）相关的动态导入错误

echo "========================================="
echo "🧹 开始清理开发环境缓存..."
echo "========================================="

# 1. 停止所有开发服务
echo "📦 停止开发服务..."
pkill -f "coze dev" 2>/dev/null
pkill -f "vite" 2>/dev/null
pkill -f "nest" 2>/dev/null

# 2. 清理编译输出
echo "🗑️  清理编译输出..."
rm -rf dist
rm -rf dist-web
rm -rf node_modules/.vite
rm -rf .taro

# 3. 清理日志文件
echo "📝 清理日志文件..."
rm -f /tmp/coze-logs/dev.log
rm -f /app/work/logs/bypass/console.log

echo "========================================="
echo "✅ 清理完成！"
echo "========================================="
echo ""
echo "📌 接下来的操作："
echo "   1. 运行: coze dev"
echo "   2. 在浏览器中硬刷新页面（Ctrl+Shift+R 或 Cmd+Shift+R）"
echo "   3. 清除浏览器缓存"
echo ""
