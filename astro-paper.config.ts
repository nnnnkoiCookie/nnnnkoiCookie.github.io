import { defineAstroPaperConfig } from "./src/types/config";

import { profile } from "./src/data/profile";

export default defineAstroPaperConfig({
  site: {
    url: "https://nnnnkoicookie.github.io/",
    title: profile.name,
    description: profile.intro,
    author: profile.name,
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
  shareLinks: [],
});
