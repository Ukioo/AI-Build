# 部署配置文档

## 生产环境构建

### 环境变量
创建 `.env.production` 文件：
```
VITE_APP_TITLE=Vue3使用指南
VITE_API_BASE_URL=https://api.vue3guide.com
```

### 构建命令
```bash
npm run build
```

### 构建产物
- `dist/` - 构建输出目录
- `dist/assets/js/` - JavaScript文件
- `dist/assets/css/` - CSS文件
- `dist/assets/images/` - 图片资源

## 部署选项

### 1. 静态网站托管

#### Netlify
1. 连接Git仓库
2. 构建命令：`npm run build`
3. 发布目录：`dist`

#### Vercel
1. 导入项目
2. 自动检测Vue.js项目
3. 部署完成

#### GitHub Pages
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-node@v2
      with:
        node-version: '18'
    - run: npm install
    - run: npm run build
    - uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### 2. CDN部署

#### 配置CDN加速
```javascript
// vite.config.ts
export default defineConfig({
  base: 'https://cdn.example.com/',
  build: {
    rollupOptions: {
      external: ['vue', 'vue-router'],
      output: {
        globals: {
          vue: 'Vue',
          'vue-router': 'VueRouter'
        }
      }
    }
  }
})
```

### 3. Docker部署

#### Dockerfile
```dockerfile
# 构建阶段
FROM node:18-alpine as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# 生产阶段
FROM nginx:alpine as production-stage
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # 启用gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;

    # SPA路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 缓存静态资源
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 性能优化

### 1. 代码分割
- 路由级别的代码分割已配置
- 第三方库独立打包
- 按需加载组件

### 2. 资源优化
- 图片压缩和WebP格式
- CSS和JS压缩
- Tree Shaking

### 3. 缓存策略
- 文件名哈希
- 浏览器缓存
- CDN缓存

## 监控和分析

### 1. 性能监控
```javascript
// 添加性能监控
if ('performance' in window) {
  window.addEventListener('load', () => {
    const navigation = performance.getEntriesByType('navigation')[0]
    console.log('页面加载时间:', navigation.loadEventEnd - navigation.loadEventStart)
  })
}
```

### 2. 错误监控
```javascript
// 全局错误处理
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error)
  // 发送错误到监控服务
})

app.config.errorHandler = (err, vm, info) => {
  console.error('Vue error:', err, info)
  // 发送错误到监控服务
}
```

### 3. 用户分析
- Google Analytics
- 用户行为追踪
- 性能指标收集

## 安全配置

### 1. CSP头部
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
```

### 2. HTTPS
- 强制HTTPS重定向
- HSTS头部设置

### 3. 依赖安全
```bash
npm audit
npm audit fix
```