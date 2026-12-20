/** Public information shared by the homepage and online CV. */
export const interests = ["三维重建、图形算法", "实时渲染与游戏引擎开发"];

export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术硕士在读",
  target: "游戏引擎开发、三维重建算法、客户端开发",
  intro:
    "胡晓伟，浙江理工大学计算机科学与技术硕士研究生，在浙江大学计算机辅助设计与图形系统全国重点实验室实习。研究大场景 3DGS 重建，使用 C++ 和 CUDA 开发 RGB-D 实时稠密重建系统。",
  github: "https://github.com/nnnnkoiCookie",
  email: "HuXiaowei_200211@163.com",
  location: "浙江杭州",
  availability:
    "可立即到岗，每周 5 天，可连续实习 3 个月以上，完整覆盖一个项目周期",
  // 正式公开版 PDF 就绪后再填写 resumeUrl。
  resumeUrl: "",
  avatar: "/images/hu-xiaowei.jpg",
};

export type Education = {
  degree: string;
  school?: string;
  major?: string;
  period?: string;
  gpa: string;
  rank: string;
  courses?: { name: string; score: number }[];
  englishTests?: { name: string; score: number }[];
};

export const education: Education[] = [
  {
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "硕士",
    period: "2025.09 – 2028.06（预计）",
    gpa: "4.33 / 4.5",
    rank: "1 / 27",
    courses: [
      { name: "计算机科学的数学基础", score: 97 },
      { name: "机器学习", score: 96 },
      { name: "图像分析与理解", score: 94 },
      { name: "算法分析与设计", score: 92 },
    ],
  },
  {
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "本科",
    period: "2021.09 – 2025.06",
    gpa: "3.57 / 4.5",
    rank: "26 / 177",
    englishTests: [
      { name: "CET-4", score: 563 },
      { name: "CET-6", score: 437 },
    ],
  },
];

export const internships = [
  {
    organization: [
      "浙江大学",
      "计算机辅助设计与图形系统",
      "全国重点实验室（CAD&CG）",
    ],
    advisor: "许威威",
    period: "2025.07 – 至今",
    description: [
      "研究方向涉及计算机图形学与三维重建，结合 GAMES101、GAMES202 及 LearnOpenGL 学习图形渲染相关知识。开发了手持式 ",
      {
        text: "RGB-D 实时扫描系统",
        href: "/projects/rgbd-dense-reconstruction/",
      },
      "，完成约 ",
      { emphasis: "1,000 m²" },
      " 室内场景重建。目前开展",
      {
        text: "大场景 3DGS 分块重建与几何质量优化",
        href: "/projects/large-scene-3dgs/",
      },
      "研究。",
    ],
  },
];

export const skills = [
  {
    title: "C++ 与工程开发",
    description:
      "熟悉 C++ 和 Python，掌握面向对象设计及 STL 常用容器与算法，具备 Qt 桌面应用开发经验。熟悉多线程编程，能运用 RAII 管理互斥锁，通过缩小临界区减少锁竞争。能使用 CMake 构建 C++/CUDA 混合工程，排查编译、链接及运行时异常。",
  },
  {
    title: "CUDA 与并行计算",
    description:
      "熟悉 CUDA 编程模型和 GPU 存储层次，具备核函数开发与调试经验。能够根据数据依赖关系划分并行任务，优化内存访问并减少线程同步开销。",
  },
  {
    title: "三维重建",
    description:
      "了解多视图几何与视觉 SLAM 的基本原理，熟悉 RGB-D 稠密重建和 3D 高斯泼溅（3DGS）。具备实时三维扫描系统开发经验，能够结合航拍影像与激光雷达点云进行大场景建模和几何优化。",
  },
  {
    title: "计算机图形学",
    description:
      "熟悉 OpenGL 图形编程与 GLSL 着色器开发，具备三维交互可视化和大场景实时渲染优化经验。理解光栅化管线与常用光照模型，了解基于物理的渲染（PBR）和光线追踪原理。",
    links: [
      { href: "/notes/graphics-fundamentals/", text: "图形学基础" },
      { href: "/notes/games202-hw1-shadows/#渲染效果", text: "阴影效果对比" },
    ],
  },
  {
    title: "Linux 与开发工具",
    description:
      "熟练使用 Linux 进行开发与调试，了解 Shell 脚本编程。熟悉 Git 版本控制，能结合提交记录和代码差异追溯问题来源。使用 AI 工具辅助梳理函数调用关系、编写代码和调试程序，并通过编译与测试验证改动。",
  },
];

export const awards = [
  {
    category: "科创成果",
    name: "“挑战杯”省级银奖、浙江省新苗人才项目（已结题）、专利申请 2 项、软件著作权 3 项",
  },
  {
    category: "奖学金",
    name: "浙江省政府奖学金（2 次）、浙江省“尚德学子”奖学金、校一等奖学金（3 次）",
  },
  {
    category: "个人荣誉",
    name: "浙江省优秀毕业生（本科）、亚（残）运会火炬手、三好学生、校十佳志愿者（志愿服务 679 小时）",
  },
];

export const campusExperiences = [
  {
    title: "学生工作",
    period: "2021.09 – 2025.06",
    description:
      "担任班长，多次获评校优秀学生干部，所在班级获评校级“优良学风班级”。",
  },
  {
    title: "志愿服务",
    period: "2023.10 – 2024.05",
    description:
      "对接亚运会组织部，负责本校近 1,800 名志愿者的服装及物资调配。",
  },
];

export const updates: { date?: string; text: string; href?: string }[] = [];
