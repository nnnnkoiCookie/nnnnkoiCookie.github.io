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

文件名与目录生成 URL，支持中文，但推荐稳定的小写英文短横线命名。不支持 frontmatter `slug`。首页优先显示 `featured: true` 的笔记，同组按更新时间排序。笔记的发布日期用于控制发布、归档和 RSS，更新日期用于排序和 RSS。正文和列表不显示具体日期，归档仅显示年份。

## 项目

在 `src/content/projects/` 中新建 Markdown 文件，并从 `templates/project.md` 复制字段。建议正文采用以下结构：

1. 项目背景与目标。
2. 约束与技术选择。
3. 自己承担的工作。
4. 关键实现与困难。
5. 结果、数据或复盘。

求职展示中，具体事实和结果比技术名词列表更有价值。没有数据时可以描述可验证的产物，不要补写无法证明的指标。

`kind` 可设为“研究课题”“工程项目”“课程实践”“个人项目”；`status` 可设为“研究中”“学习中”“进行中”“已完成”“持续维护”。只有精选项目显示在首页，列表页显示所有公开项目。项目支持子目录。

## 在线简历

首页参考 [刘欣然的在线简历](https://linsensn.github.io/) 的内容组织。桌面版左侧展示个人资料，右侧栏目可折叠。简历页的姓名、联系方式与求职方向居中排列，打印时会自动展开所有栏目。手机上资料栏移到正文上方。头像位于 `public/images/hu-xiaowei.jpg`，由 `profile.avatar` 指定。

- `src/data/profile.ts` 中，`internships` 维护实习经历，`target` 用于求职意向，`availability` 可写到岗时间。按从近到远的顺序填写 `education`，每段可包含 `school`、`major`、`degree`、`period`、`details`。学校、地区、邮箱和 PDF 留空时不占位置。首页“关于我”的介绍和分享摘要在 `src/content/pages/about.md` 统一维护，`src/pages/index.astro` 负责展示。旧地址 `/about/` 会跳转至首页。
- `skills`、`awards`、`campusExperiences` 分别维护专业技能、竞赛荣誉、校园与志愿服务经历，填入真实条目后会同时出现在首页和简历。近况 `updates` 只在首页展示。
- 项目的 `summary` 可单独填写首页和列表摘要，省略时沿用 `description`。在项目 Markdown 中指定 `includeInCV: true` 才会在在线简历中展示，`highlights` 为简历要点列表，可以填写普通文本，也可以用 `label` 和 `text` 分别填写粗体小标题和正文，`relatedNote` 是笔记 ID（例如 `games202-hw1-shadows`），`relatedNoteLabel` 可指定笔记链接的显示文字。`period` 可填写项目实际起止时间，留空时显示 `status`。文章发布日期与项目时间相互独立。
- `/cv/` 是独立的在线简历页面，可以通过页尾的“打印网页版”生成纸质版。若另有正式的求职 PDF，可配置 `profile.resumeUrl` 添加直达链接。

项目可添加 `cover: "/images/projects/example.webp"` 和 `coverAlt`；添加图片后自动显示为左图右文，未添加时保持文字条目。`github` 和 `demo` 字段分别显示代码和演示链接。

## 项目演示视频

大场景和室内重建分别对应 `src/content/projects/large-scene-3dgs.md` 和 `src/content/projects/rgbd-dense-reconstruction.md`。在项目文件顶部的 `videos` 数组里按展示顺序维护片名、文件路径和时长，示例见 `templates/project.md`。演示列表只显示片名，时长供屏幕阅读器使用。上传前移除音轨，将无声 MP4 放在 `public/videos/`，用小写英文、数字和连字符命名。首页和简历的演示链接跳转到项目页。单个视频直接显示播放器，默认静音并由读者手动播放。多个视频按组展示，点击片名后加载。若只有外部观看地址，可填写 `demo`。没有视频时省略这些字段。

按 `videos` 中的 `group` 归组，同组视频按填写顺序显示。省略分组时直接显示视频。可用 `id` 设置视频锚点。参考 RGB-D 项目文件。`detailIntro` 仅用于项目详情页，简历仍读取 `description` 和 `highlights`。

已核实的训练耗时、峰值显存或扫描性能可以追加到各项目的 `highlights` 中，并在正文交代测试环境。GAMES202 有可展示的作业后，再补充对应项目的 `videos` 或 `github`，按需要开启 `includeInCV`。原始视频、答辩材料及私人简历留在仓库外。

## 图片与附件

页面固定资源放在 `public/`，Markdown 中使用以 `/` 开头的路径，例如：

```md
![项目界面](/images/projects/example.png)
```

与单篇笔记紧密相关的图片，也可以放在笔记旁边并使用相对路径。提交前运行 `npm run build`，Astro 会检查资源引用是否有效。

Markdown 文件链接及 Obsidian 双链的规则见 [Obsidian 协作](OBSIDIAN.md)。运行 `npm run verify:dist` 检查生成页面的站内链接、图片、锚点与发布边界。大型 3DGS 数据、训练检查点不放入本站，效果展示优先使用压缩视频和截图。
