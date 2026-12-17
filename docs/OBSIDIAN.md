# Obsidian 与主页协作

## 内容边界

网站仓库是公开的。`publish: false`、`draft: true` 只阻止生成网页，**不会隐藏提交到 GitHub 的原文件或附件**。私人知识库应放在仓库之外，只有确认可以公开的内容才复制到网站。

当前没有自动扫描或导出私人 Vault 的脚本，发布动作保持为人工选择和检查。

## 打开公开内容

在 Obsidian 中选择“打开本地仓库”，打开 `src/content/`。其中 `notes/`、`projects/`、`pages/` 分别用于笔记、项目和独立页面。建议私人 Vault 和这个公开 Vault 分开。

如需 Obsidian Templates，把仓库根目录的 `templates/` 中模板复制到该 Vault 的 `_templates/`，在 Templates 设置中选择此目录。`_templates/` 位于三个集合目录之外，不进入网站。插入模板时 Obsidian 会替换日期占位符；直接复制文件时必须手动填写日期。

## 日期与公开开关

```yaml
pubDatetime: "2026-12-15T00:00:00+08:00"
publish: true
draft: false
```

支持带引号的 ISO 时间、YAML 原生时间和 `YYYY-MM-DD` 字符串。日期字符串默认按上海时区零点处理。建议始终用带时区的完整 ISO 时间，避免 YAML 对纯日期的隐式转换。

公开需同时满足 `publish: true`、非草稿、发布日期已到。省略 `publish` 时默认不公开。文章更新后再填写 `modDatetime`。设置未来日期不会自动触发部署：到期仍需 push 或手动运行 Actions。

## 数学公式

正文沿用 Obsidian 的 `$...$` 行内公式。独立公式的前后各写一行 `$$`，公式上下留空行。构建时由 KaTeX 生成 MathML，无需手动转换或插入公式截图。

## 笔记链接

以下 `.md` 正文语法会在构建时转换到真实网页路径：

```md
[课题介绍](../projects/large-scene-3dgs.md)
[[orb-slam2-windows-build|Windows 编译笔记]]
[[orb-slam2-windows-build#前言|前言]]
```

文件路径按正文所在文件的目录解析。Wiki 链接还可按当前集合根目录、公开 Vault 根目录或唯一文件名/标题查找。重名时必须写清目录。文件名决定 URL，不使用 frontmatter `slug`；发布后尽量保持文件名稳定。

公开文章链接到不存在、未公开、未来发布或有歧义的目标会阻止构建。代码块与行内代码里的示例不会被改写。

## 图片与下载

```md
![阴影比较](./assets/shadow-comparison.png)
![[assets/shadow-comparison.png|阴影比较]]
[下载简历](/resume.pdf)
```

相邻图片由 Astro 处理；必须先添加真实图片，不能保留空路径。PDF、ZIP 等下载文件放在 `public/`，使用 `/resume.pdf` 这样的站点根路径。

不支持笔记嵌入 `![[note]]`、块引用 `#^id`、图片尺寸 `|300`、Dataview 或 Obsidian 插件脚本。公开内容遇到这些需求时，应改成普通文章链接、标题链接或标准 Markdown。MDX 适合有组件需求的页面，Obsidian 写作优先使用 `.md`。

## 两台电脑维护

每次开始前，在干净的工作区运行 `git pull --rebase`。首次安装或依赖锁文件变更后执行 `npm ci`。编辑完成后：

```bash
npm test
npm run build
npm run verify:dist
git add -A
git diff --cached
git commit -m "docs: update rendering notes"
git push origin main
```

`.obsidian` 和本地缓存不会提交。避免两台设备同时修改同一文件，也不要把同一个代码目录同时交给 Git 与云盘自动同步。
