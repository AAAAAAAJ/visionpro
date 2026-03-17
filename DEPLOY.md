# GitHub Pages 部署说明

## 自动部署（推荐）

### 方法 1: 使用 GitHub Actions

1. 访问 https://github.com/AAAAAAAJ/visionpro/actions
2. 启用 GitHub Actions
3. 推送代码后会自动部署

### 方法 2: 手动启用 GitHub Pages

1. 访问 https://github.com/AAAAAAAJ/visionpro/settings/pages
2. 在 **Build and deployment** 下:
   - **Source**: 选择 "Deploy from a branch"
   - **Branch**: 选择 `main` 分支，文件夹选择 `/ (root)`
3. 点击 **Save**

部署完成后，你的应用将在以下地址可用:
```
https://AAAAAAAJ.github.io/visionpro/
```

## 本地测试

```bash
# 使用 Python
python3 -m http.server 8000

# 或使用 Node.js
npx http-server -p 8000
```

## 在 Vision Pro 上访问

部署后，在 Vision Pro 的 Safari 浏览器中打开:
```
https://AAAAAAAJ.github.io/visionpro/
```

## 添加自定义域名（可选）

1. 在仓库设置中添加 CNAME 文件
2. 配置 DNS 记录
3. 在 GitHub Pages 设置中添加自定义域名

## 故障排除

### 页面显示 404
- 等待几分钟让部署完成
- 检查 GitHub Actions 标签页查看部署状态

### 资源加载失败
- 确保所有路径都是相对的
- 检查 manifest.json 中的路径
