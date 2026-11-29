# UNKNOWN PLANET（未知星球）

一个无需后端、可在 PC 与 Android 浏览器运行的 Three.js/WebGL 第一人称外星文明探索网页游戏。项目使用程序化 3D 场景与内置 Three.js 模块，支持本地运行，可部署到 GitHub Pages。

## 本地运行

由于浏览器 ES modules 的安全限制，请使用本地静态服务器，不要直接用 `file://` 打开。进入项目目录后运行：

```bash
python3 -m http.server 8000
```

随后访问 `http://localhost:8000`。

## 操作

- PC：WASD 移动，鼠标控制视角，空格跳跃，E 交互；点击开始游戏后启用鼠标视角。
- Android：左侧虚拟摇杆移动，右侧拖动观察，屏幕按钮执行跳跃、交互和全屏。
- HUD 提供坐标、时间、地图与探索进度；游戏进度保存在浏览器本地。

## GitHub Pages 部署

1. 将项目文件放到 GitHub 仓库根目录。
2. 在仓库 Settings → Pages 中选择从 `main` 分支根目录发布。
3. 等待 Pages 部署完成后访问 GitHub 给出的站点地址。

项目含 `.nojekyll`，Three.js 使用本地 `three.module.js`，运行无需第三方 CDN 或后端服务。
