FROM node:18-alpine

WORKDIR /app

# 安装依赖
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --prod

# 复制构建产物
COPY dist ./dist

# 暴露端口
EXPOSE 3000

# 启动服务
CMD ["node", "dist/main.js"]
