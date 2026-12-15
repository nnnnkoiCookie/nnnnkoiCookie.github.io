/** Information shared by the homepage and the printable CV. */
export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术 · 硕士在读",
  target: "游戏图形与实时渲染",
  intro:
    "胡晓伟，浙江理工大学计算机科学与技术硕士研究生，在浙江大学 CAD&CG 国家重点实验室实习。研究大场景 3DGS 重建，曾开发 RGB-D 实时稠密重建系统，求职方向为游戏图形与实时渲染。",
  github: "https://github.com/nnnnkoiCookie",
  email: "HuXiaowei_200211@163.com",
  location: "",
  availability: "",
  resumeUrl: "",
  avatar: "/images/hu-xiaowei.jpg",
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
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "硕士",
    period: "2025.09 – 至今",
    details: ["GPA 4.33 / 5.0，排名 1 / 27"],
  },
  {
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "本科",
    period: "2021.09 – 2025.06",
    details: ["GPA 3.57 / 5.0，排名 26 / 177"],
  },
];

export const internships = [
  {
    organization: "浙江大学 CAD&CG 国家重点实验室",
    period: "2025.09 – 至今",
    description:
      "从事三维重建与计算机图形学研究，关注大场景下的相机位姿估计和 3D Gaussian Splatting（3DGS）重建。",
  },
];

export const skills = [
  {
    title: "开发工具",
    description:
      "使用 C++、CUDA 和 CMake 开发三维重建系统，熟悉 Linux 开发环境与 Git 协作流程。",
  },
  {
    title: "三维视觉",
    description:
      "有 RGB-D 图像对齐、视觉跟踪、TSDF 融合和网格提取经验，使用过 OpenCV、Eigen 和 g2o。",
  },
  {
    title: "实时渲染",
    description: "正在学习 GAMES202，关注实时阴影、全局光照与降噪。",
  },
  { title: "英语水平", description: "CET-4 563 分，CET-6 437 分。" },
];

export const awards = [
  { category: "学科竞赛", name: "“挑战杯”", result: "省级银奖" },
  { category: "奖学金", name: "浙江省政府奖学金", result: "获奖 2 次" },
  { category: "科研项目", name: "浙江省新苗人才项目", result: "已结题" },
  { category: "知识产权", name: "软件著作权", result: "3 项" },
  { category: "知识产权", name: "专利申请 1 项", result: "实质审查中" },
];

export const updates: { date: string; text: string; href?: string }[] = [];
