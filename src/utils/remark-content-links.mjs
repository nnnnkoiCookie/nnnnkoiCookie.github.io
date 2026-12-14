import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { slug as headingSlug } from "github-slugger";
import { contentUrl } from "./content-paths.mjs";
import { isPublished } from "./content-date.mjs";

const markdown = /\.(md|mdx)$/i;
const imageFile = /\.(png|jpe?g|webp|gif|avif|svg)$/i;
const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const inside = (base, file) => {
  const relative = path.relative(base, file);
  return (
    relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative))
  );
};

export function createContentIndex(root = process.cwd()) {
  const entries = [];
  const assets = [];
  const urls = new Set();
  for (const collection of ["notes", "projects", "pages"]) {
    const base = path.join(root, "src/content", collection);
    function scan(dir) {
      if (!existsSync(dir)) return;
      for (const item of readdirSync(dir, { withFileTypes: true })) {
        if (item.name.startsWith(".") || item.name.startsWith("_")) continue;
        const file = path.join(dir, item.name);
        if (item.isDirectory()) scan(file);
        else if (item.isFile() && markdown.test(file)) {
          const { frontmatter: data, content: body } = parseFrontmatter(
            readFileSync(file, "utf8")
          );
          if (data.slug)
            throw new Error(
              `${file}: use the filename as the stable URL; frontmatter slug is not supported.`
            );
          const entry = path.relative(base, file).split(path.sep).join("/");
          const url = contentUrl(collection, entry);
          if (urls.has(url)) throw new Error(`Duplicate content URL: ${url}`);
          urls.add(url);
          entries.push({
            file,
            collection,
            entry,
            data,
            body,
            url,
            published: collection === "pages" || isPublished(data),
          });
        } else if (item.isFile()) assets.push(file);
      }
    }
    scan(base);
  }
  return { root, entries, assets };
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new Error(`Invalid encoded link: ${value}`);
  }
}

export function resolveContentLink(
  raw,
  source,
  index,
  { wiki = false, image = false } = {}
) {
  if (external.test(raw)) return raw;
  const [beforeHash, ...hash] = raw.split("#");
  const anchor = decode(hash.join("#"));
  if (anchor.startsWith("^"))
    throw new Error(
      "Obsidian block references are not supported; link to a heading instead."
    );
  const suffix = anchor
    ? `#${wiki ? encodeURIComponent(headingSlug(anchor)) : hash.join("#")}`
    : "";
  if (!beforeHash) return suffix;
  const target = decode(beforeHash);
  const contentRoot = path.join(index.root, "src/content");
  const publicRoot = path.join(index.root, "public");
  if (target.startsWith("/") && !markdown.test(target)) {
    if (image && !existsSync(path.join(publicRoot, target.slice(1))))
      throw new Error(`Missing public image: ${target}`);
    return raw;
  }
  if (!image && !wiki && !markdown.test(target)) {
    if (/\.(pdf|zip|png|jpe?g|webp)$/i.test(target))
      throw new Error(
        `Place downloads in public/ and use a root URL: ${target}`
      );
    return raw;
  }
  const sourceDir = path.dirname(source.file);
  const vaultBase = path.join(contentRoot, source.collection);
  const candidates = [path.resolve(sourceDir, target)];
  if (wiki)
    candidates.push(
      path.resolve(vaultBase, target),
      path.resolve(contentRoot, target)
    );
  if (!image && !markdown.test(target))
    candidates.push(
      ...candidates.flatMap(file => [`${file}.md`, `${file}.mdx`])
    );
  if (
    candidates.some(
      file => !inside(contentRoot, file) && !inside(publicRoot, file)
    )
  )
    throw new Error(`Link leaves the content/public directories: ${raw}`);
  if (image) {
    if (!imageFile.test(target))
      throw new Error(
        `Only image embeds are supported, not embedded notes: ${raw}`
      );
    let found = candidates.filter(
      file => existsSync(file) && statSync(file).isFile()
    );
    if (!found.length && wiki)
      found = index.assets.filter(file => path.basename(file) === target);
    found = [...new Set(found)];
    if (found.length !== 1)
      throw new Error(`Missing or ambiguous image: ${raw}`);
    if (inside(publicRoot, found[0]))
      return `/${path.relative(publicRoot, found[0]).split(path.sep).map(encodeURIComponent).join("/")}`;
    return `./${path.relative(sourceDir, found[0]).split(path.sep).join("/")}`;
  }
  let matches = index.entries.filter(entry => candidates.includes(entry.file));
  if (!matches.length && wiki) {
    matches = index.entries.filter(
      entry =>
        entry.collection === source.collection &&
        (entry.data.title === target ||
          path.basename(entry.file).replace(markdown, "") === target)
    );
  }
  if (matches.length !== 1)
    throw new Error(`Missing or ambiguous note: ${raw}`);
  if (!matches[0].published)
    throw new Error(`Public content links to an unpublished note: ${raw}`);
  if (image) throw new Error(`Note embeds are not supported: ${raw}`);
  return `${matches[0].url}${suffix}`;
}

export default function remarkContentLinks(options = {}) {
  return (tree, file) => {
    const index = options.index ?? createContentIndex(options.root);
    const filePath = path.resolve(
      String(file.path ?? file.data?.astro?.filePath ?? "")
    );
    const source = index.entries.find(entry => entry.file === filePath);
    if (!source?.published) return;
    function visit(node) {
      if (["link", "image", "definition"].includes(node.type)) {
        node.url = resolveContentLink(node.url, source, index, {
          image: node.type === "image",
        });
      }
      if (!node.children || ["link", "linkReference"].includes(node.type))
        return;
      node.children = node.children.flatMap(child => {
        if (child.type !== "text") {
          visit(child);
          return [child];
        }
        const parts = [];
        const regex = /(!?)\[\[([^\]\n]+)\]\]/g;
        let cursor = 0;
        for (const match of child.value.matchAll(regex)) {
          if (match.index > cursor)
            parts.push({
              type: "text",
              value: child.value.slice(cursor, match.index),
            });
          const [target, ...labels] = match[2].split("|");
          const label = labels.join("|") || target.split("#")[0] || target;
          const embedded = match[1] === "!";
          if (embedded && /^\d+(?:x\d+)?$/.test(label))
            throw new Error(
              "Obsidian image dimensions are not supported; use alt text instead."
            );
          const url = resolveContentLink(target, source, index, {
            wiki: true,
            image: embedded,
          });
          parts.push(
            embedded
              ? { type: "image", url, alt: label }
              : {
                  type: "link",
                  url,
                  children: [{ type: "text", value: label }],
                }
          );
          cursor = match.index + match[0].length;
        }
        if (!cursor) return [child];
        if (cursor < child.value.length)
          parts.push({ type: "text", value: child.value.slice(cursor) });
        return parts;
      });
    }
    try {
      visit(tree);
    } catch (error) {
      throw new Error(`${source.entry}: ${error.message}`);
    }
  };
}
