import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createContentIndex } from "../src/utils/remark-content-links.mjs";

const dist = path.resolve("dist");
const origin = "https://nnnnkoicookie.github.io";
const errors = [];
const htmlFiles = [];
function walk(dir) {
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) walk(file);
    else if (item.name.endsWith(".html")) htmlFiles.push(file);
  }
}
walk(dist);
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  if (html.includes('class="katex-error"'))
    errors.push(`${file}: invalid math expression`);
  const pathname =
    "/" +
    path
      .relative(dist, file)
      .split(path.sep)
      .join("/")
      .replace(/index\.html$/, "");
  for (const match of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    const raw = match[1].replaceAll("&amp;", "&");
    if (!raw || /^(mailto:|tel:|data:|javascript:)/.test(raw)) continue;
    const url = new URL(raw, origin + pathname);
    if (url.origin !== origin) continue;
    let target = path.join(dist, decodeURIComponent(url.pathname));
    if (existsSync(target) && statSync(target).isDirectory())
      target = path.join(target, "index.html");
    if (!existsSync(target)) {
      errors.push(`${pathname}: missing ${raw}`);
      continue;
    }
    if (url.hash && target.endsWith(".html")) {
      const anchor = decodeURIComponent(url.hash.slice(1));
      const body = readFileSync(target, "utf8");
      if (!body.includes(`id="${anchor}"`))
        errors.push(`${pathname}: missing anchor ${raw}`);
    }
  }
  if (!html.includes('<html dir="ltr" lang="zh-cn"'))
    errors.push(`${pathname}: missing Chinese document language`);
}
for (const entry of createContentIndex().entries.filter(
  entry => !entry.published
)) {
  if (existsSync(path.join(dist, decodeURIComponent(entry.url), "index.html")))
    errors.push(`Unpublished page leaked: ${entry.url}`);
}
for (const required of [
  "index.html",
  "about/index.html",
  "cv/index.html",
  "projects/index.html",
  "projects/large-scene-3dgs/index.html",
  "projects/rgbd-dense-reconstruction/index.html",
  "projects/games202/index.html",
  "notes/index.html",
  "rss.xml",
  "sitemap-index.xml",
  "robots.txt",
  "pagefind/pagefind.js",
]) {
  if (!existsSync(path.join(dist, required)))
    errors.push(`Missing output: ${required}`);
}
if (errors.length) throw new Error(errors.join("\n"));
console.log(
  `Verified ${htmlFiles.length} pages, internal links/assets/anchors, and publication boundaries.`
);
