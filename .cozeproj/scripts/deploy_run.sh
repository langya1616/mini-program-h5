#!/bin/bash
set -Eeuo pipefail

echo "=== deploy_run.sh started at $(date) ==="
echo "COZE_WORKSPACE_PATH: ${COZE_WORKSPACE_PATH}"

start_service() {
    local port="${DEPLOY_RUN_PORT:-3000}"
    local server_dir="${COZE_WORKSPACE_PATH}/server"
    
    echo "Checking for main.js in: ${server_dir}/dist"
    
    # 确定 main.js 的位置（webpack 输出在 dist/src/main.js，tsc 输出在 dist/main.js）
    local main_path=""
    local work_dir=""
    if [ -f "${server_dir}/dist/src/main.js" ]; then
        main_path="${server_dir}/dist/src/main.js"
        work_dir="${server_dir}/dist/src"
        echo "Found main.js at: ${main_path} (webpack build)"
    elif [ -f "${server_dir}/dist/main.js" ]; then
        main_path="${server_dir}/dist/main.js"
        work_dir="${server_dir}/dist"
        echo "Found main.js at: ${main_path} (tsc build)"
    else
        echo "ERROR: main.js not found in ${server_dir}/dist"
        echo "Listing contents:"
        ls -la "${server_dir}/dist" 2>/dev/null || echo "Directory not found"
        find "${server_dir}/dist" -name "main.js" -type f 2>/dev/null || echo "No main.js found"
        exit 1
    fi
    
    # 切换到 server 目录，这样 node 可以找到 node_modules
    cd "${server_dir}"
    
    # 设置 NODE_PATH 以防万一
    export NODE_PATH="${server_dir}/node_modules"
    
    echo "Starting NestJS HTTP service on port ${port}..."
    echo "Working directory: $(pwd)"
    echo "NODE_PATH: ${NODE_PATH}"
    
    # 启动服务
    node "${main_path}" -p "${port}"
}

start_service
