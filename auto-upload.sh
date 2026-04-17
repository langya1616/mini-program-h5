========================================
药通宝小程序 - 自动化部署脚本
========================================
使用说明：

1. 下载此脚本到您的电脑
2. 双击运行（Windows）或在终端运行（Mac）
3. 脚本会自动完成上传到微信

========================================
系统要求：
- 微信开发者工具已安装
- 已登录微信开发者工具
- 代码包已下载并解压
========================================

#!/bin/bash

# 药通宝小程序 - 自动化上传脚本
# 版本：1.0.10

echo "======================================="
echo "药通宝小程序 - 自动化上传"
echo "======================================="

# 检查微信开发者工具路径
echo "正在检测微信开发者工具..."

# Windows 路径
if [ -d "/c/Program Files (x86)/Tencent/微信web开发者工具" ]; then
    CLI_PATH="/c/Program Files (x86)/Tencent/微信web开发者工具/cli.bat"
    echo "✅ 找到微信开发者工具（Windows）"
elif [ -d "/c/Program Files/Tencent/微信web开发者工具" ]; then
    CLI_PATH="/c/Program Files/Tencent/微信web开发者工具/cli.bat"
    echo "✅ 找到微信开发者工具（Windows）"
# macOS 路径
elif [ -d "/Applications/wechatwebdevtools.app" ]; then
    CLI_PATH="/Applications/wechatwebdevtools.app/Contents/MacOS/cli"
    echo "✅ 找到微信开发者工具（Mac）"
else
    echo "❌ 未找到微信开发者工具"
    echo "请确认微信开发者工具已安装"
    echo "Windows: https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html"
    exit 1
fi

# 检查 dist 目录
echo ""
echo "正在检查代码包..."
if [ ! -d "./dist" ]; then
    echo "❌ 未找到 dist 目录"
    echo "请确保已下载并解压代码包"
    echo "下载地址：http://localhost:8088/download.html"
    exit 1
fi

echo "✅ 找到 dist 目录"

# 检查必要文件
echo ""
echo "正在检查必要文件..."
if [ ! -f "./dist/app.js" ] || [ ! -f "./dist/app.json" ] || [ ! -f "./dist/project.config.json" ]; then
    echo "❌ dist 目录缺少必要文件"
    exit 1
fi

echo "✅ 必要文件齐全"

# 上传代码
echo ""
echo "======================================="
echo "开始上传代码到微信..."
echo "======================================="
echo ""

# 使用微信开发者工具 CLI 上传
"$CLI_PATH" upload \
    --project ./dist \
    --version 1.0.10 \
    --desc "更新食药同源详情页图片展示功能"

if [ $? -eq 0 ]; then
    echo ""
    echo "======================================="
    echo "✅ 上传成功！"
    echo "======================================="
    echo ""
    echo "下一步操作："
    echo "1. 访问微信公众平台：https://mp.weixin.qq.com/"
    echo "2. 进入【版本管理】→【开发版】"
    echo "3. 应该能看到版本 1.0.10"
    echo "4. 点击【提交审核】"
    echo "5. 等待审核通过"
    echo "6. 审核通过后，点击【发布】"
    echo ""
else
    echo ""
    echo "======================================="
    echo "❌ 上传失败"
    echo "======================================="
    echo ""
    echo "请检查："
    echo "1. 微信开发者工具是否已登录"
    echo "2. 网络连接是否正常"
    echo "3. 是否有足够的权限"
    echo ""
    exit 1
fi
