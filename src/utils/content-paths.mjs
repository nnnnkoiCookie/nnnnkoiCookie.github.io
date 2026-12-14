import slugify from "slugify";
import kebabcase from "lodash.kebabcase";

export const contentPatterns = ["**/*.{md,mdx}", "!**/[_.]*", "!**/[_.]*/**"];

/** One path convention for collection IDs, routes, and Obsidian links. */
export function contentId(entry) {
  return entry
    .replaceAll("\\", "/")
    .replace(/\.(md|mdx)$/i, "")
    .split("/")
    .map(segment =>
      /[^\x00-\x7F]/.test(segment)
        ? kebabcase(segment)
        : slugify(segment, { lower: true, strict: true })
    )
    .join("/");
}

export function contentUrl(collection, entry) {
  const id = contentId(entry);
  const path = collection === "pages" ? id : `${collection}/${id}`;
  return `/${path.split("/").map(encodeURIComponent).join("/")}/`;
}
