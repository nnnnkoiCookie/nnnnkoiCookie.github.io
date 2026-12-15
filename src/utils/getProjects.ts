import { getCollection } from "astro:content";
import { isPublished } from "./content-date.mjs";

export async function getProjects() {
  const projects = await getCollection("projects", ({ data }) =>
    isPublished(data)
  );
  return projects.sort(
    (a, b) =>
      Number(b.data.featured) - Number(a.data.featured) ||
      b.data.order - a.data.order ||
      b.data.pubDatetime.getTime() - a.data.pubDatetime.getTime()
  );
}
