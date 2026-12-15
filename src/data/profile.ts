/** Public information shared by the homepage and the printable CV. */
export const profile = {
  name: "Hu Xiaowei",
  headline: "研究生 · 大场景三维重建",
  target: "游戏图形与实时渲染",
  intro:
    "Hu Xiaowei 的在线简历。研究大场景 3D Gaussian Splatting 重建，学习 GAMES202，求职方向为游戏图形与实时渲染。",
  bio: [
    "我是一名在读研究生，课题是大场景 3D Gaussian Splatting（3DGS）重建。我关注相机从远景推向近景时，如何保留场景细节，同时控制显存占用和每帧的渲染时间。",
    "我正在学习 GAMES202《高质量实时渲染》，尤其关注游戏中光照、阴影和材质的表现，以及它们对帧率的影响。",
  ],
  github: "https://github.com/nnnnkoiCookie",
  email: "",
  location: "",
  availability: "",
  resumeUrl: "",
  avatar: "",
};

export type Education = {
  degree: string;
  school?: string;
  major?: string;
  period?: string;
  details?: string[];
};

export const education: Education[] = [
  {
    degree: "研究生在读",
    details: ["研究方向为大场景三维重建与新视角合成。"],
  },
];

// Add only public entries. Empty sections are omitted.
export const awards: { category: string; name: string; period: string }[] = [];
export const skills: { title: string; description: string }[] = [];
export const updates: { date: string; text: string; href?: string }[] = [];
