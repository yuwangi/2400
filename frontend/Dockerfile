# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 拷贝依赖配置
COPY package*.json ./

# 配置淘宝镜像源
RUN npm config set registry https://registry.npmmirror.com

# 必须使用 npm ci 避免“本地能跑容器报错”
RUN npm ci

# 拷贝所有代码
COPY . .

# 构建产物
RUN npm run build

# 生产阶段
FROM nginx:alpine

# 拷贝自定义 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 拷贝构建好的静态文件
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
