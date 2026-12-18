# 主页构建与发布

推送到 `main` 后，[Deploy to GitHub Pages](../.github/workflows/deploy.yml) 使用 Astro 生成 `dist/`，再由 `actions/deploy-pages` 发布到[个人主页](https://nnnnkoicookie.github.io/)。在仓库的 **Settings → Pages → Build and deployment** 中，将 **Source** 设为 **GitHub Actions**。已有工作流，无需新建工作流或 `gh-pages` 分支。

## 发布前检查

本地与工作流使用 Node.js 24 和 npm 11.17.0。首次准备环境或依赖有变动时运行 `npm ci`。修改[个人资料、项目或笔记](CONTENT.md)后，按工作流的顺序检查。

```bash
npm test
npm run build
npm run verify:dist
git status --short
```

构建会检查公开内容、生成静态页面并刷新搜索索引。`npm run verify:dist` 验证页面、站内链接、资源、锚点和未公开内容的发布边界。仅提交本次修改的源文件，提交前用 `git diff --cached` 核对，跳过 `dist/`、`public/pagefind/`、`.astro/` 和 `node_modules/`。

## 核对发布结果

1. 在 [Actions 全部工作流](https://github.com/nnnnkoiCookie/nnnnkoiCookie.github.io/actions) 中按提交号核对所有运行记录。正常推送只触发一次 `Deploy to GitHub Pages`，其中 `build` 和 `deploy` 两个任务均应成功。
2. 核对部署的提交号与 `main` 最新提交一致，打开本次修改的页面，按改动范围检查图片、搜索和 [RSS](https://nnnnkoicookie.github.io/rss.xml)。

## 常见问题

- **网站已更新，提交仍显示红叉**。如果同一提交还触发了 `pages build and deployment`，并在 `Build with Jekyll` 报 YAML 错误，检查 Pages 的发布来源。从分支根目录发布时，Jekyll 会把 `.astro` 文件开头的代码当作 YAML 解析。将来源切回 [GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)，在下次推送后核对全部工作流。历史失败记录会保留。
- **Astro 构建失败**。打开 `build` 日志，找到第一个失败的步骤，用上方命令在本地复现。修复后重新推送。
- **部署后页面返回 404 或样式缺失**。先检查部署的提交号与 `dist/` 中的文件路径。本站使用用户主页域名，`astro.config.ts` 无需添加仓库名作为 `base`。
- **重新发布当前版本**。在 [Deploy to GitHub Pages](https://github.com/nnnnkoiCookie/nnnnkoiCookie.github.io/actions/workflows/deploy.yml) 页面选择 **Run workflow**，指定 `main` 即可重新构建当前版本。

[Astro 部署文档](https://docs.astro.build/en/guides/deploy/github/) · [withastro/action](https://github.com/withastro/action)
