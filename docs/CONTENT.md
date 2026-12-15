# 内容维护说明

## 学习笔记

在 `src/content/notes/` 中新建 `.md` 或 `.mdx` 文件。文件名会成为 URL，例如：

```text
src/content/notes/astro/content-collections.md
→ /notes/astro/content-collections/
```

复制 `templates/note.md` 作为起点。主要字段：

- `title`：标题。
- `description`：列表页和搜索结果中的摘要。
- `pubDatetime`：首次发布日期，使用带时区的 ISO 时间。
- `modDatetime`：更新时间，可选。
- `tags`：标签数组。
- `publish`：是否允许公开发布。
- `draft`：是否仍为草稿。
- `featured`：是否作为精选内容优先展示。

只有明确设置 `publish: true`、非草稿且发布日期已到的笔记才会生成网页。默认不公开。该开关不保护公开 Git 仓库中的源文件。

日期可以使用带引号的 ISO 时间，例如 `"2026-12-15T00:00:00+08:00"`。`modDatetime` 只在确有更新时填写。复制模板后先替换所有日期占位符。

文件名与目录生成 URL，支持中文，但推荐稳定的小写英文短横线命名。不支持 frontmatter `slug`。首页优先显示 `featured: true` 的笔记，同组按更新时间排序。

## 项目

在 `src/content/projects/` 中新建 Markdown 文件，并从 `templates/project.md` 复制字段。建议正文采用以下结构：

1. 项目背景与目标。
2. 约束与技术选择。
3. 自己承担的工作。
4. 关键实现与困难。
5. 结果、数据或复盘。

求职展示中，具体事实和结果比技术名词列表更有价值。没有数据时可以描述可验证的产物，不要补写无法证明的指标。

`kind` 可设为“研究课题”“课程实践”“个人项目”；`status` 可设为“研究中”“学习中”“进行中”“已完成”“持续维护”。只有精选项目显示在首页，列表页显示所有公开项目。项目支持子目录。

## 需要你补充的位置

- `src/data/profile.ts`：个人简介、公开邮箱、教育信息、照片和简历链接。空字段不显示。`avatar` 可填写 `/images/profile.jpg`，对应文件放到 `public/images/`。`updates` 数组维护真实近况；为空时首页隐藏 News 分节。
- `src/content/pages/about.md`：详细背景、经历和研究兴趣。
- `src/content/projects/large-scene-3dgs.md`：补充允许公开的方法、个人贡献、效果图与实验条件。
- `src/content/projects/games202.md`：只列实际完成的作业和扩展，附上课程来源、代码与演示。
- `public/resume.pdf`：准备好 PDF 后再添加，并将 `profile.resumeUrl` 设为 `/resume.pdf`。

目前项目页是研究方向和学习状态的真实介绍；笔记是记录框架与学习路线，没有补写实验指标或课程完成情况。

## 在线简历

首页参考 [刘欣然的在线简历](https://linsensn.github.io/) 的内容组织。桌面版左侧展示个人资料，右侧的教育、项目和笔记栏目可折叠。手机上资料栏移到正文上方。默认山景是本站的图形标志，可在 `profile.avatar` 改成自己的照片。

- `src/data/profile.ts` 中，`profile.bio` 用于首页介绍，`target` 用于求职意向，`availability` 可写到岗时间。按从近到远的顺序填写 `education`，每段可包含 `school`、`major`、`degree`、`period`、`details`。学校、地区、邮箱和 PDF 留空时不占位置。
- `skills`、`awards` 数组控制专业技能与竞赛荣誉，填入真实条目后会同时出现在首页和简历。近况 `updates` 只在首页展示。
- 在项目 Markdown 中指定 `includeInCV: true` 才会在在线简历中展示，`highlights` 为简历要点列表，`relatedNote` 是笔记 ID（例如 `3dgs-research-notes`）。`period` 可填写项目实际起止时间，留空时显示 `status`。文章发布日期与项目时间相互独立。
- `/cv/` 是独立的在线简历页面，可以通过“打印 / 保存为 PDF”生成纸质版。若另有正式的求职 PDF，可配置 `profile.resumeUrl` 添加直达链接。

项目可添加 `cover: "/images/projects/example.webp"` 和 `coverAlt`；添加图片后自动显示为左图右文，未添加时保持文字条目。`github` 和 `demo` 字段分别显示代码和演示链接。

## 图片与附件

页面固定资源放在 `public/`，Markdown 中使用以 `/` 开头的路径，例如：

```md
![项目界面](/images/projects/example.png)
```

与单篇笔记紧密相关的图片，也可以放在笔记旁边并使用相对路径。提交前运行 `npm run build`，Astro 会检查资源引用是否有效。

Markdown 文件链接及 Obsidian 双链的规则见 [Obsidian 协作](OBSIDIAN.md)。运行 `npm run verify:dist` 检查生成页面的站内链接、图片、锚点与发布边界。大型 3DGS 数据、训练检查点不放入本站，效果展示优先使用压缩视频和截图。
