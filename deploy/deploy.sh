#!/bin/bash

# 部署脚本
# 使用方法: bash deploy.sh

echo "========================================="
echo "药通宝项目部署脚本"
echo "========================================="

# 设置项目路径
PROJECT_PATH="/www/wwwroot/yaotongbao"
LOG_PATH="$PROJECT_PATH/logs"

# 创建日志目录
mkdir -p $LOG_PATH

# 检查Node.js
echo "检查 Node.js..."
node_version=$(node -v 2>/dev/null || echo "not installed")
echo "Node.js 版本: $node_version"

if [[ "$node_version" == "not installed" ]]; then
    echo "错误: 未安装 Node.js，请先安装 Node.js 18.x 或更高版本"
    exit 1
fi

# 检查pnpm
echo "检查 pnpm..."
pnpm_version=$(pnpm -v 2>/dev/null || echo "not installed")
if [[ "$pnpm_version" == "not installed" ]]; then
    echo "安装 pnpm..."
    npm install -g pnpm
fi
echo "pnpm 版本: $(pnpm -v)"

# 检查PostgreSQL
echo "检查 PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "警告: 未安装 PostgreSQL，请手动安装并配置数据库"
    echo "可以执行: yum install postgresql postgresql-server"
else
    echo "PostgreSQL 已安装"
fi

# 安装依赖
echo "========================================="
echo "安装项目依赖..."
cd $PROJECT_PATH
pnpm install

# 构建前端
echo "========================================="
echo "构建前端代码..."
pnpm build:web

# 构建后端
echo "========================================="
echo "构建后端代码..."
pnpm build:server

# 初始化数据库（如果需要）
echo "========================================="
echo "提示: 如果是首次部署，请手动初始化数据库："
echo "  psql -U postgres -f $PROJECT_PATH/deploy/init.sql"

# 配置环境变量
echo "========================================="
if [ ! -f "$PROJECT_PATH/.env" ]; then
    echo "复制环境配置文件..."
    cp $PROJECT_PATH/deploy/.env $PROJECT_PATH/.env
    echo "请根据实际情况修改 .env 文件中的配置"
fi

# 使用PM2启动服务
echo "========================================="
echo "使用PM2启动服务..."
if ! command -v pm2 &> /dev/null; then
    echo "安装 PM2..."
    npm install -g pm2
fi

# 停止旧服务
pm2 stop yaotongbao-api 2>/dev/null
pm2 delete yaotongbao-api 2>/dev/null

# 启动新服务
pm2 start $PROJECT_PATH/deploy/ecosystem.config.js

# 保存PM2配置
pm2 save

# 设置开机自启
pm2 startup

echo "========================================="
echo "部署完成！"
echo "========================================="
echo "后端API地址: http://47.239.83.149:3000"
echo "H5前端地址: http://47.239.83.149:5000"
echo ""
echo "查看服务状态: pm2 status"
echo "查看日志: pm2 logs yaotongbao-api"
echo "重启服务: pm2 restart yaotongbao-api"
echo "========================================="
