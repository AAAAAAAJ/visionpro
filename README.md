# Vision Pro 沉浸式体验应用

一个专为 Apple Vision Pro 设计的空间计算 Web 应用，提供沉浸式 3D 体验和自然交互。

## 功能特性

### 3D 空间环境
- 动态粒子系统（2000+ 可交互粒子）
- 360 度星空背景
- 悬浮几何体和旋转环
- 三种环境模式：宇宙、海洋、森林

### 交互方式
- **视线追踪** - 注视选择 UI 元素
- **捏合手势** - 空中捏合确认选择
- **手掌滚动** - 滚动和导航
- **鼠标/触摸** - 传统交互方式支持

### 空间音频
- 3D 定位音效
- 环境音频支持
- 可开关音频系统

### 视觉效果
- 毛玻璃效果 UI 面板
- 渐变色彩主题
- 发光文字效果
- 动态粒子动画

## 快速开始

### 本地运行

1. **使用 Python 内置服务器**
```bash
cd vision-pro-experience
python3 -m http.server 8000
```

2. **使用 Node.js http-server**
```bash
npx http-server -p 8000
```

3. **使用 VS Code Live Server**
- 安装 Live Server 扩展
- 右键 index.html 选择 "Open with Live Server"

### 在 Vision Pro 上运行

1. 将应用部署到 Web 服务器（如 Vercel、Netlify）
2. 在 Vision Pro 的 Safari 浏览器中打开 URL
3. 或将应用添加到主屏幕作为独立应用运行

## 文件结构

```
vision-pro-experience/
├── index.html          # 主 HTML 文件
├── manifest.json       # PWA 清单
├── sw.js              # Service Worker
├── styles/
│   └── main.css       # 主样式表
└── js/
    ├── main.js        # 主逻辑
    └── webxr-module.js # WebXR 支持模块
```

## 技术栈

- **Three.js** - 3D 渲染引擎
- **WebXR** - 沉浸式体验 API
- **CSS Backdrop Filter** - 毛玻璃效果
- **Web Audio API** - 空间音频
- **Service Worker** - 离线支持

## 键盘快捷键

| 按键 | 功能 |
|------|------|
| `ESC` | 关闭所有面板 |
| `空格` | 开始体验 |
| `1` | 切换到主页视图 |
| `2` | 切换到画廊视图 |
| `3` | 切换到设置视图 |

## Vision Pro 特定功能

### 眼动追踪
应用支持 Vision Pro 的眼动追踪功能：
- 注视 UI 元素时会高亮显示
- 注视时间超过 500ms 触发悬停状态

### 手势识别
- **捏合** - 拇指和食指捏合进行选择
- **注视 + 捏合** - 主要交互方式
- **手掌向上** - 滚动内容

### 空间音频
使用 Vision Pro 的空间音频功能，声音会根据 3D 场景中的位置播放。

## PWA 功能

- 离线运行支持
- 添加到主屏幕
- 独立应用模式运行
- 后台数据同步

## 浏览器支持

| 浏览器 | 支持程度 |
|--------|----------|
| Safari (Vision Pro) | 完全支持 |
| Safari (macOS/iOS) | 完全支持 |
| Chrome (WebXR) | 部分支持 |
| Firefox | 基本 3D 支持 |

## 性能优化

1. **粒子数量** - 可通过滑块调整（100-5000）
2. **动态质量** - 根据设备性能自动调整
3. **懒加载** - 按需加载资源
4. **缓存策略** - Service Worker 缓存静态资源

## 部署

### Vercel
```bash
npm i -g vercel
vercel deploy
```

### Netlify
```bash
npm i -g netlify-cli
netlify deploy
```

### GitHub Pages
1. 推送代码到 GitHub
2. 启用 GitHub Pages
3. 选择 main 分支

## 自定义

### 更改颜色主题
编辑 `js/main.js` 中的 `colorThemes` 对象：

```javascript
this.colorThemes = {
    custom: { primary: '#your-color', secondary: '#your-color' }
};
```

### 添加新场景
在 `setMode` 方法中添加新模式：

```javascript
case 'custom':
    // 自定义场景逻辑
    break;
```

## 故障排除

### 问题：3D 场景不显示
- 检查浏览器控制台是否有错误
- 确保 WebGL 已启用
- 尝试更新显卡驱动

### 问题：WebXR 不可用
- Vision Pro 需要运行 visionOS 1.2+
- 确保使用 HTTPS 或 localhost
- 在 Safari 设置中启用 WebXR

### 问题：性能低下
- 降低粒子密度
- 关闭动态效果
- 减少同时运行的应用

## 未来计划

- [ ] 支持多用户协作
- [ ] 添加更多 3D 场景
- [ ] 支持手柄控制器
- [ ] 添加语音控制
- [ ] 支持 AR _passthrough_ 模式

## 许可证

MIT License - 自由使用和修改

## 贡献

欢迎提交 Issue 和 Pull Request！
