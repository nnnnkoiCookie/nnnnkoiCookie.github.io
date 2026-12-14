import sharp from "sharp";

await sharp("src/assets/site/default-og.svg")
  .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
  .toFile("public/default-og.jpg");

console.log("站点分享图已生成。 ");
