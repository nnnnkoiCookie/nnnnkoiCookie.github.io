# GitHub Pages 部署

仓库是 GitHub 用户主页仓库 `nnnnkoiCookie/nnnnkoiCookie.github.io`，因此 `astro.config.ts` 只需要配置站点域名，不需要设置 `base`。

## 首次启用

1. 打开 GitHub 仓库的 **Settings → Pages**。
2. 在 **Build and deployment** 中将 **Source** 设为 **GitHub Actions**。
3. 将本地代码推送到 `main` 分支。
4. 打开仓库的 **Actions** 页面查看 `Deploy to GitHub Pages` 工作流。

工作流位于 `.github/workflows/deploy.yml`，使用 Astro 官方维护的 `withastro/action` 构建，再由 `actions/deploy-pages` 发布。

## 日常发布

推送到 `main` 会自动部署。下例假设只修改了个人资料。

```bash
git pull --rebase
npm ci
npm test
npm run build
npm run verify:dist
git status --short
git add -- src/data/profile.ts
git diff --cached
git commit -m "Update public profile"
git push origin main
```

也可以在 GitHub Actions 页面手动触发 `workflow_dispatch`。

Actions 固定 Node.js 24 和 npm 11.17.0，先运行回归测试、公开内容预检、生产构建，再验证生成页面后上传 `dist/`。不需要为这套官方工作流创建 `gh-pages` 分支，也不需要手工上传 `dist/`。

线上验收不仅是 HTTP 200：还要确认首页包含新的研究方向，项目详情、笔记、图片、搜索以及 `/rss.xml` 正常，Actions 中成功部署的提交与当前 `main` 一致。

参考：[Astro 官方部署文档](https://docs.astro.build/en/guides/deploy/github/) · [withastro/action](https://github.com/withastro/action)。

## 常见检查

- 如果同时出现 `pages build and deployment` 和 `Deploy to GitHub Pages`，且前者在 `Build with Jekyll` 失败，请在仓库的 Pages 设置中将 Source 切换为 GitHub Actions。
- 如果 Actions 构建失败，先在本地运行 `npm ci && npm run build`。
- 如果页面返回 404，确认 Pages 的 Source 为 GitHub Actions。
- 如果样式或链接路径错误，确认这是用户名主页仓库，并且 `astro.config.ts` 没有设置 `base`。
- 不要提交 `dist/`、`node_modules/` 或 `public/pagefind/`；这些内容由构建过程生成。
