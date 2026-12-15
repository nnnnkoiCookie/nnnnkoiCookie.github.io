/** Public information shared by the homepage and online CV. */
export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术硕士在读",
  target: "游戏引擎开发、实时渲染、图形算法",
  intro:
    "胡晓伟，浙江理工大学计算机科学与技术硕士研究生，在浙江大学计算机辅助设计与图形系统全国重点实验室实习。研究大场景 3DGS 重建，开发过基于 C++ 和 CUDA 的 RGB-D 实时稠密重建系统。",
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
    details: [
      "GPA 4.33 / 5.0，排名 1 / 27。研究方向为三维重建与计算机图形学。",
    ],
  },
  {
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "本科",
    period: "2021.09 – 2025.06",
    details: ["GPA 3.57 / 5.0，排名 26 / 177。"],
  },
];

export const internships = [
  {
    organization: "浙江大学计算机辅助设计与图形系统全国重点实验室（CAD&CG）",
    period: "2025.09 – 至今",
    description:
      "围绕三维重建与计算机图形学开展研究，关注大场景的训练视角选择、分块计算开销和建筑表面的几何质量。",
  },
];

export const skills = [
  {
    title: "编程与开发",
    description:
      "使用 C++、CUDA 和 CMake 开发三维重建系统，熟悉 Linux 开发环境与 Git 协作流程。",
  },
  {
    title: "图形与几何",
    description:
      "在重建系统中使用相机投影与反投影、稀疏体素表示和 Marching Cubes 网格提取。",
  },
  {
    title: "三维视觉",
    description:
      "使用过 OpenCV、Eigen 和 g2o，具备 RGB-D 视觉跟踪、位姿优化与 TSDF 融合经验。",
  },
  {
    title: "实时系统",
    description:
      "使用信号量和循环队列协调多线程任务，通过活跃体素块管理和增量更新减少重复计算。",
  },
  {
    title: "实时渲染",
    description:
      "正在学习 GAMES202《高质量实时渲染》，关注实时阴影、全局光照、基于物理的着色与降噪。",
  },
  { title: "英语能力", description: "CET-4 563 分，CET-6 437 分。" },
];

export const awards = [
  { category: "学科竞赛", name: "“挑战杯”", result: "省级银奖" },
  { category: "奖学金", name: "浙江省政府奖学金", result: "获奖 2 次" },
  {
    category: "奖学金",
    name: "浙江省“尚德学子”奖学金、校一等奖学金、社会活动奖学金",
    result: "获奖",
  },
  { category: "科研项目", name: "浙江省新苗人才项目", result: "已结题" },
  { category: "知识产权", name: "软件著作权", result: "3 项" },
  { category: "知识产权", name: "专利申请 1 项", result: "实质审查中" },
  {
    category: "校园荣誉",
    name: "三好学生、优秀学生干部、十佳志愿者",
    result: "校级",
  },
];

export const updates: { date: string; text: string; href?: string }[] = [];
