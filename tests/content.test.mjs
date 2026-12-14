import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import {
  createMarkdownProcessor,
  parseFrontmatter,
} from "@astrojs/markdown-remark";
import {
  normalizeContentDate,
  formatContentDate,
  isPublished,
} from "../src/utils/content-date.mjs";
import { contentId, contentPatterns } from "../src/utils/content-paths.mjs";
import { glob } from "tinyglobby";
import remarkContentLinks, {
  createContentIndex,
  resolveContentLink,
} from "../src/utils/remark-content-links.mjs";

const dateSchema = z.preprocess(normalizeContentDate, z.date());
test("quoted/unquoted ISO and Obsidian date fields are accepted", () => {
  for (const value of [
    '"2026-08-27T00:00:00+08:00"',
    "2026-08-27T00:00:00+08:00",
    '"2026-08-27"',
  ]) {
    const { frontmatter } = parseFrontmatter(
      `---\npubDatetime: ${value}\n---\n`
    );
    const date = dateSchema.parse(frontmatter.pubDatetime);
    assert.equal(formatContentDate(date), "2026年8月27日");
  }
});
test("invalid dates and unexpanded templates cannot pass schema validation", () => {
  for (const value of [
    "",
    null,
    0,
    "{{date:YYYY-MM-DD}}T09:00:00+08:00",
    "2026-02-30",
    "2026-12-15T24:01:00Z",
    "2026-08-27T09:00:00",
  ]) {
    assert.equal(dateSchema.safeParse(value).success, false, String(value));
  }
});
test("date display does not depend on the build machine timezone", () => {
  const before = process.env.TZ;
  try {
    for (const timeZone of ["UTC", "Asia/Shanghai", "America/Los_Angeles"]) {
      process.env.TZ = timeZone;
      assert.equal(
        formatContentDate("2026-08-27T00:00:00+08:00"),
        "2026年8月27日"
      );
    }
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
});
test("publication is explicit and respects draft/future dates", () => {
  const data = { pubDatetime: "2020-01-01", publish: true, draft: false };
  assert.equal(isPublished(data), true);
  for (const change of [
    { publish: undefined },
    { publish: false },
    { publish: "true" },
    { draft: true },
    { pubDatetime: "2999-01-01" },
  ]) {
    assert.equal(isPublished({ ...data, ...change }), false);
  }
});

test("Markdown and Obsidian links share public route rules", async t => {
  const root = mkdtempSync(path.join(tmpdir(), "portfolio-content-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const add = (relative, contents) => {
    const file = path.join(root, relative);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, contents);
    return file;
  };
  const note = (title, published = true) =>
    `---\ntitle: ${title}\npubDatetime: "2020-01-01"\npublish: ${published}\n---\n## 阴影比较\nBody`;
  const file = add("src/content/notes/source.md", note("Source"));
  add("src/content/notes/graphics/阴影 笔记.md", note("阴影笔记"));
  add("src/content/notes/private.md", note("Private", false));
  add("src/content/notes/a/same.md", note("Same A"));
  add("src/content/notes/b/same.md", note("Same B"));
  add("src/content/projects/Research Demo.md", note("Project"));
  add("src/content/notes/picture.png", "test fixture");
  add("src/content/notes/_template.md", "not a published note");
  add("src/content/notes/_drafts/published.md", note("Excluded draft"));
  add(
    "src/content/notes/graphics/_templates/published.md",
    note("Excluded template")
  );
  add("src/content/notes/.hidden/published.md", note("Excluded hidden file"));
  const index = createContentIndex(root);
  const loadedNotes = await glob(contentPatterns, {
    cwd: path.join(root, "src/content/notes"),
  });
  assert.deepEqual(
    loadedNotes.sort(),
    index.entries
      .filter(entry => entry.collection === "notes")
      .map(entry => entry.entry)
      .sort()
  );
  const source = index.entries.find(entry => entry.file === file);
  const resolve = (target, options) =>
    resolveContentLink(target, source, index, options);
  assert.equal(
    resolve("../projects/Research%20Demo.md"),
    "/projects/research-demo/"
  );
  assert.equal(
    resolve("graphics/阴影 笔记.md"),
    "/notes/graphics/%E9%98%B4%E5%BD%B1-%E7%AC%94%E8%AE%B0/"
  );
  assert.equal(
    resolve("阴影笔记#阴影比较", { wiki: true }),
    "/notes/graphics/%E9%98%B4%E5%BD%B1-%E7%AC%94%E8%AE%B0/#%E9%98%B4%E5%BD%B1%E6%AF%94%E8%BE%83"
  );
  assert.equal(
    resolve("picture.png", { wiki: true, image: true }),
    "./picture.png"
  );
  for (const target of ["missing", "same"])
    assert.throws(
      () => resolve(target, { wiki: true }),
      /Missing or ambiguous/
    );
  assert.throws(() => resolve("private.md"), /unpublished/);
  assert.throws(() => resolve("../../../../secret.md"), /leaves/);
  assert.throws(
    () => resolve("source.md", { wiki: true, image: true }),
    /Only image embeds/
  );
  assert.throws(
    () => resolve("source#^block", { wiki: true }),
    /block references/
  );
  assert.equal(
    index.entries.some(entry => entry.entry.startsWith("_")),
    false
  );
  assert.equal(contentId("graphics\\Shadow Notes.md"), "graphics/shadow-notes");

  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    remarkPlugins: [[remarkContentLinks, { index }]],
  });
  const result = await processor.render(
    "[[阴影笔记|阅读笔记]]\n\n[项目](../projects/Research%20Demo.md)\n\n`[[unresolved-code]]`\n\n```md\n[[also-code]]\n```",
    { fileURL: pathToFileURL(file) }
  );
  assert.match(result.code, /阅读笔记<\/a>/);
  assert.match(result.code, /href="\/projects\/research-demo\/"/);
  assert.match(result.code, /\[\[unresolved-code\]\]/);
  assert.match(result.code, /\[\[also-code\]\]/);
  const draftFile = path.join(root, "src/content/notes/private.md");
  await processor.render("[[unfinished-draft-link]]", {
    fileURL: pathToFileURL(draftFile),
  });
});
