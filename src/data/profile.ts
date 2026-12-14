/** Only fill fields you want to make public. Empty contact fields are hidden. */
export const profile = {
  name: "Hu Xiaowei",
  headline: "大场景三维重建 · 实时渲染",
  intro:
    "目前的研究生课题聚焦大场景 3D Gaussian Splatting 重建。正在学习 GAMES202，逐步积累实时渲染实践，希望向游戏图形与渲染方向发展。",
  bio: [
    "我目前的研究生课题主要聚焦大场景 3D Gaussian Splatting（3DGS）重建，关注三维场景表示、重建质量与渲染效率。",
    "正在学习 GAMES202：高质量实时渲染，希望将三维重建研究与实时图形实践相互联系，逐步向游戏图形与渲染方向发展。这里记录我的研究、项目实践与学习笔记。",
  ],
  github: "https://github.com/nnnnkoiCookie",
  email: "",
  resumeUrl: "",
  education: "",
  avatar: "",
};

/** Add real milestones only; an empty list hides the News section. */
export const updates: { date: string; text: string; href?: string }[] = [];
