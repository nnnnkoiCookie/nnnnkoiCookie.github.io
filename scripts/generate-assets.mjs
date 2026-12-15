import sharp from "sharp";

await sharp("src/assets/site/default-og.svg")
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile("public/default-og.jpg");

// Keep small browser and home-screen icons in sync with the vector original.
const cap = sharp("public/favicon.svg", { density: 720 });
await Promise.all([
  cap.clone().resize(32, 32).png().toFile("public/favicon-32.png"),
  cap
    .clone()
    .resize(180, 180)
    .flatten({ background: "#fff" })
    .png()
    .toFile("public/apple-touch-icon.png"),
]);

console.log("已生成站点图标与分享图。");
