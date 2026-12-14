---
title: "个人主页与学习笔记"
description: "面向求职展示和长期学习沉淀的静态个人网站，支持多端维护并为 Obsidian 工作流预留接口。"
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
role: "基于 AstroPaper 的配置、改造与维护"
github: "https://github.com/nnnnkoiCookie/nnnnkoiCookie.github.io"
order: 0
---

## 项目目标

这个项目希望解决两个问题：一是为求职场景提供比简历更完整的展示入口，二是让学习笔记不再停留在零散文件中，而是能够经过整理后持续发布。

## 方案设计

- 使用 Astro 生成静态站点，兼顾加载速度、SEO 和 Markdown 写作体验。
- 基于 AstroPaper 的博客能力，重新设计面向个人介绍和项目展示的首页。
- 通过内容集合约束笔记和项目的 Frontmatter，减少跨设备编辑时的格式差异。
- 使用 GitHub Actions 自动构建并部署到 GitHub Pages。
- 使用 Git 连接 Windows、macOS 和未来的 Obsidian 知识库。

## 当前状态

源码包含主页、内容集合、公开笔记校验与 GitHub Pages 工作流。该网站持续作为研究与学习记录的发布入口。
