/** Public information shared by the homepage and online CV. */
export const interests = ["三维重建、图形算法", "实时渲染与游戏引擎开发"];

export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术硕士在读",
  target: "三维重建算法、游戏引擎开发、客户端开发",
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
      "研究学习方向涉及计算机图形学、三维重建，结合 GAMES101、202 系列课程学习渲染相关内容。实践开发了手持式 ",
      {
        text: "RGB-D 实时扫描系统",
        href: "/projects/rgbd-dense-reconstruction/",
      },
      "，能高效完成超 ",
      { emphasis: "1,000 m²" },
      " 室内场景重建，目前着手研究",
      {
        text: "大场景 3DGS 分块重建与几何质量优化",
        href: "/projects/large-scene-3dgs/",
      },
      "。",
    ],
  },
];

export const skills = [
  {
    title: "编程与工程开发",
    description:
      "熟悉 C++ 和 Python，具备多线程编程与并发控制经验。能使用 CMake 构建 C++/CUDA 混合工程，排查编译、链接及运行时异常。",
  },
  {
    title: "CUDA 与并行计算",
    description:
      "熟悉 CUDA 线程组织、存储层次与原子操作，具备 GPU 端体素块并发分配、TSDF 并行融合及光线投射的开发经验。",
  },
  {
    title: "三维重建",
    description:
      "了解多视图几何与视觉 SLAM 的基本原理，熟悉 RGB-D 配准、相机位姿估计与 TSDF 融合。已完成手持式 RGB-D 实时扫描系统的开发与集成，目前研究激光雷达辅助的大场景 3D Gaussian Splatting（3DGS）分块重建。具备航拍影像与点云联合建模、训练视图筛选及几何先验约束下的高斯优化经验。",
  },
  {
    title: "计算机图形学",
    description:
      "熟悉 GPU 渲染管线，理解几何变换、光栅化、纹理采样、抗锯齿与光照着色，了解基于物理的渲染和路径追踪原理。能使用 OpenGL 进行三维交互可视化，使用 GLSL 实现 Shadow Mapping、PCF 和 PCSS。具备 CUDA 实时表面渲染、网格提取及大场景 LoD 渲染优化经验。",
    links: [
      { href: "/notes/graphics-fundamentals/", text: "图形学基础" },
      { href: "/notes/games202-hw1-shadows/#渲染效果", text: "阴影效果对比" },
    ],
  },
  {
    title: "开发环境与工具",
    description: "熟练使用 Linux，熟悉 Git 版本管理，能使用 AI 工具辅助开发。",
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
