#!/bin/bash
set -Eeuo pipefail

cd "${COZE_WORKSPACE_PATH}"
if [ -f "./.cozeproj/scripts/init_env.sh" ]; then
    echo "⚙️ Initializing environment..."
    # 使用 bash 执行，确保即使没有 x 权限也能跑
    bash ./.cozeproj/scripts/init_env.sh
else
    echo "⚠️ Warning: init_env.sh not found, skipping environment init."
fi
echo "Installing dependencies..."
# 安装所有依赖（包含 Taro 核心和 React）
pnpm install

# 修复 trading_posts 表的 status 字段约束问题（使用 Node.js 脚本）
echo "Fixing trading_posts status constraint..."
cd "${COZE_WORKSPACE_PATH}/server"
node scripts/fix-db-constraint.js || echo "Warning: Database fix script failed, continuing build..."

cd "${COZE_WORKSPACE_PATH}"
echo "Building the Taro project..."
pnpm build

echo "Build completed successfully! Assets are in /dist"
