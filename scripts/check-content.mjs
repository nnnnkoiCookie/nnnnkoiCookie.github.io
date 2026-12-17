import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import { pathToFileURL } from "node:url";
import remarkContentLinks, {
  createContentIndex,
} from "../src/utils/remark-content-links.mjs";

const index = createContentIndex();
const processor = await createMarkdownProcessor({
  remarkPlugins: [remarkMath, [remarkContentLinks, { index }]],
});
let checked = 0;
for (const entry of index.entries.filter(entry => entry.published)) {
  await processor.render(entry.body, { fileURL: pathToFileURL(entry.file) });
  checked++;
}
console.log(
  `Checked ${checked} published Markdown entries and their Obsidian links.`
);
