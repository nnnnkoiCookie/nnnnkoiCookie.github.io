import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://nnnnkoicookie.github.io/",
    title: "Hu Xiaowei",
    description:
      "Hu Xiaowei 的个人主页：大场景 3DGS 重建研究、GAMES202 学习与实时渲染实践。",
    author: "Hu Xiaowei",
    profile: "https://nnnnkoicookie.github.io/",
    ogImage: "default-og.jpg",
    lang: "zh-cn",
    timezone: "Asia/Shanghai",
    dir: "ltr",
  },
  posts: {
    perPage: 4,
    perIndex: 4,
    scheduledPostMargin: 0,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: true,
      url: "https://github.com/nnnnkoiCookie/nnnnkoiCookie.github.io/edit/main/",
    },
    search: "pagefind",
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/nnnnkoiCookie",
      linkTitle: "访问 Hu Xiaowei 的 GitHub",
    },
  ],
  shareLinks: [],
});
