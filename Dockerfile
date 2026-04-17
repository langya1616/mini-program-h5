# 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制项目文件
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json ./server/

# 安装依赖
RUN pnpm install

# 复制源代码
COPY server ./server

# 构建后端
RUN pnpm --filter server build

# 运行阶段
FROM node:18-alpine

WORKDIR /app

# 复制构建产物
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/server/node_modules ./node_modules
COPY --from=builder /app/node_modules/.pnpm/pg@* ./node_modules/.pnpm/

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["node", "dist/main.js"]
