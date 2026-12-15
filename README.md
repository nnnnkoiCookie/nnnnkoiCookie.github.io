# 胡晓伟的个人主页

基于 [Astro](https://astro.build/) 与 [AstroPaper](https://github.com/satnaing/astro-paper) 的个人主页，展示大场景 3DGS 重建、RGB-D 实时稠密重建与 GAMES202 学习，面向游戏引擎开发、实时渲染和图形算法岗位。站点地址：<https://nnnnkoicookie.github.io/>。

## 技术栈

- Astro 7 + TypeScript
- Tailwind CSS 4
- Astro Content Collections（Markdown / MDX）
- Pagefind 静态搜索
- GitHub Pages + GitHub Actions
- Node.js 24 + npm 11

## 本地运行

```bash
cd Blog
npm ci
npm run dev
```

浏览器访问 <http://localhost:4321>。

提交前执行完整检查：

```bash
npm test
npm run build
npm run verify:dist
npm run preview
```

## 内容位置

- `src/pages/index.astro`：求职展示首页
- `src/pages/cv.astro`：在线简历与打印版，共用个人资料和公开项目
- `src/data/profile.ts`：姓名、方向、简介、GitHub、邮箱与简历入口
- `src/content/pages/about.md`：个人介绍
- `src/content/projects/`：项目内容
- `src/content/notes/`：学习笔记
- `templates/`：Obsidian 可用的 Frontmatter 模板
- `astro-paper.config.ts`：域名、语言、搜索等全局配置

详细说明见：[内容维护](docs/CONTENT.md)、[Obsidian 协作](docs/OBSIDIAN.md)和[部署指南](docs/DEPLOY.md)。

## Windows 与 macOS 同步

不要同步 `node_modules`。两端只通过 Git 同步源码和 `package-lock.json`：

```bash
git pull --rebase
npm ci
npm run dev
```

提交前只暂存本次编辑的文件。以修改 3DGS 笔记为例。

```bash
git status --short
git add -- src/content/notes/3dgs-research-notes.md
git diff --cached
git commit -m "描述本次修改"
git push origin main
```

每台设备都安装 Node.js 24；`npm ci` 会按照锁文件安装一致的依赖。

初次克隆或锁文件更新后运行 `npm ci` 即可，不必每次写笔记都重装。项目提供 `.nvmrc` 和 `.gitattributes` 统一 Node 主版本与换行符。不要将整个代码目录交给另一套云盘同步，同时通过 Git 管理。

首次补充内容可按 [内容维护](docs/CONTENT.md) 操作。不要把未公开的课题数据或私人笔记放入这个公开仓库：`publish: false` 只控制网页，不控制 GitHub 源文件可见性。

## 主题来源

站点图标使用 Wikimedia [OOjs UI academic-progressive](https://commons.wikimedia.org/wiki/File:OOjs_UI_icon_academic-progressive.svg)（CC0）。构建时根据 `public/favicon.svg` 生成浏览器及桌面快捷方式图标。

本项目以 AstroPaper 为基础进行个性化改造。AstroPaper 及其原始代码采用 MIT License，原始许可文本保留在 [LICENSE](LICENSE) 中。
