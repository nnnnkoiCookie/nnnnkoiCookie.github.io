---
title: "个人主页与学习笔记"
description: "基于 AstroPaper 搭建个人网站，用同一份 Markdown 维护项目和笔记，支持站内搜索与自动发布。"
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
includeInCV: true
relatedNote: "building-my-personal-site"
highlights:
  - "用 Git 在 macOS 与 Windows 间同步源码。构建时转换 Obsidian 双链，校验公开内容和站内链接。"
---

## 从笔记到网页

我希望在 macOS 和 Windows 上都能维护同一套内容，也希望读者能从项目介绍直接找到相关的研究和学习笔记。

- **跨设备写作**。用 Git 同步 Markdown 文件。构建时将相对链接和常用的 Obsidian 双链转换为站内链接。
- **内容检查**。根据公开标记、草稿状态和发布日期决定哪些项目和笔记生成网页，检查失效链接和缺失的图片。
- **搜索与发布**。使用 Pagefind 索引公开项目与笔记。推送到主分支后，GitHub Actions 运行测试、构建和页面检查，再部署到 GitHub Pages。

关于内容组织和写作流程，见[为什么搭建这个个人主页](../notes/building-my-personal-site.md)。
