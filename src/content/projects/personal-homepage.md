---
title: "个人主页与学习笔记"
description: "基于 AstroPaper 和 Markdown 维护项目与学习笔记，集成静态全文检索、内容校验和 GitHub Pages 自动部署。"
pubDatetime: 2026-08-27T00:00:00+08:00
modDatetime: 2026-08-27T00:00:00+08:00
featured: false
publish: true
draft: false
status: "持续维护"
stack:
  - Astro
  - TypeScript
  - Tailwind CSS
  - Pagefind
  - GitHub Actions
kind: "个人项目"
role: "站点开发与维护"
github: "https://github.com/nnnnkoiCookie/nnnnkoiCookie.github.io"
order: 0
includeInCV: false
---

## 内容管理与发布

- **跨平台写作**　通过 Git 同步 macOS 和 Windows 上的 Markdown 源文件，构建时将相对路径和 Obsidian 双向链接解析为站内 URL。
- **构建校验**　根据公开标记、草稿状态与发布日期筛选内容，检查页面引用、资源路径及章节锚点。
- **全文检索与部署**　使用 Pagefind 为公开项目和笔记生成静态索引。主分支更新后，由 GitHub Actions 执行测试与构建，校验通过后部署至 GitHub Pages。
