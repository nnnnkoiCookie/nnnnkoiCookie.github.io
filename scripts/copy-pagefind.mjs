import { cp, mkdir, rm } from "node:fs/promises";

await rm("public/pagefind", { recursive: true, force: true });
if (process.argv.includes("--clean")) process.exit(0);

await mkdir("public/pagefind", { recursive: true });
await cp("dist/pagefind", "public/pagefind", {
  recursive: true,
  force: true,
});

console.log("Pagefind 索引已同步到 public/pagefind。 ");
