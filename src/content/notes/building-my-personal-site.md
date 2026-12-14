---
title: "为什么搭建这个个人主页"
description: "记录个人主页的目标、内容结构，以及 Astro 与 Obsidian 的协作方式。"
pubDatetime: 2026-08-27T00:00:00+08:00
modDatetime: 2026-08-27T00:00:00+08:00
featured: false
publish: true
draft: false
tags:
  - Astro
  - 个人主页
  - Obsidian
---

这个网站的首要目标，是为项目和学习过程提供一个稳定、易访问的展示入口。相比只放一份简历，我希望访客能够进一步看到项目背景、实现思路和持续学习的记录。

## 内容结构

网站目前分为三个主要部分：

1. 首页负责快速介绍和内容导航。
2. 项目页面强调目标、技术选择、过程与结果。
3. 学习笔记记录可以公开的知识沉淀。

## 为什么选择 Astro

Astro 很适合以 Markdown 为主的静态内容站点。它生成的页面轻量，内容模型清晰，也便于通过 GitHub Pages 自动部署。

## 如何与 Obsidian 协作

公开笔记保存在 `src/content/notes`。后续可以把这个目录作为 Obsidian 仓库的一部分，或从独立的私人知识库筛选带有 `publish: true` 的笔记后同步到这里。

这样，日常记录、内容整理和公开发布可以形成一条连续的工作流。
