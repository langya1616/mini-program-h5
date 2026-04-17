@echo off
chcp 65001 >nul
echo =======================================
echo 药通宝小程序 - 自动化上传
echo =======================================

echo.
echo 正在检测微信开发者工具...

REM 检查微信开发者工具路径
if exist "C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat" (
    set "CLI_PATH=C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat"
    echo ✅ 找到微信开发者工具
) else if exist "C:\Program Files\Tencent\微信web开发者工具\cli.bat" (
    set "CLI_PATH=C:\Program Files\Tencent\微信web开发者工具\cli.bat"
    echo ✅ 找到微信开发者工具
) else (
    echo ❌ 未找到微信开发者工具
    echo 请确认微信开发者工具已安装
    echo 下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
    pause
    exit /b 1
)

echo.
echo 正在检查代码包...
if not exist "dist" (
    echo ❌ 未找到 dist 目录
    echo 请确保已下载并解压代码包到当前目录
    echo.
    echo 如何获取代码包：
    echo 1. 访问：http://localhost:8088/download.html
    echo 2. 点击【立即下载部署包】
    echo 3. 解压到当前目录
    echo.
    pause
    exit /b 1
)

echo ✅ 找到 dist 目录

echo.
echo 正在检查必要文件...
if not exist "dist\app.js" (
    echo ❌ dist 目录缺少必要文件
    pause
    exit /b 1
)

if not exist "dist\app.json" (
    echo ❌ dist 目录缺少必要文件
    pause
    exit /b 1
)

if not exist "dist\project.config.json" (
    echo ❌ dist 目录缺少必要文件
    pause
    exit /b 1
)

echo ✅ 必要文件齐全

echo.
echo =======================================
echo 开始上传代码到微信...
echo =======================================
echo.

REM 使用微信开发者工具 CLI 上传
"%CLI_PATH%" upload --project ./dist --version 1.0.10 --desc "更新食药同源详情页图片展示功能"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo =======================================
    echo ✅ 上传成功！
    echo =======================================
    echo.
    echo 下一步操作：
    echo 1. 访问微信公众平台：https://mp.weixin.qq.com/
    echo 2. 进入【版本管理】→【开发版】
    echo 3. 应该能看到版本 1.0.10
    echo 4. 点击【提交审核】
    echo 5. 等待审核通过
    echo 6. 审核通过后，点击【发布】
    echo.
) else (
    echo.
    echo =======================================
    echo ❌ 上传失败
    echo =======================================
    echo.
    echo 请检查：
    echo 1. 微信开发者工具是否已登录
    echo 2. 网络连接是否正常
    echo 3. 是否有足够的权限
    echo.
)

pause
