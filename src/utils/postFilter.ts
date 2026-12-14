import type { CollectionEntry } from "astro:content";
import { isPublished } from "./content-date.mjs";

export function postFilter({ data }: CollectionEntry<"posts">) {
  return isPublished(data);
}
