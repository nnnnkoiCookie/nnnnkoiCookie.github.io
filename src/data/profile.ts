/** Public information shared by the homepage and online CV. */
export const interests = ["三维重建、图形算法", "实时渲染与游戏引擎开发"];

export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术硕士在读",
  target: "三维重建、图形算法与实时渲染",
  intro:
    "胡晓伟，浙江理工大学计算机科学与技术硕士研究生，在浙江大学计算机辅助设计与图形系统全国重点实验室实习。研究大场景 3DGS 重建，使用 C++ 和 CUDA 开发 RGB-D 实时稠密重建系统。",
  github: "https://github.com/nnnnkoiCookie",
  email: "HuXiaowei_200211@163.com",
  location: "浙江杭州",
  // 确定后填写到岗时间与实习周期，正式公开版 PDF 就绪后再填写 resumeUrl。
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
    period: "2025.09 – 2028.06（预计）",
    details: [
      "GPA 4.33 / 4.5，排名 1 / 27。研究方向为三维重建与计算机图形学。",
    ],
  },
  {
    school: "浙江理工大学",
    major: "计算机科学与技术",
    degree: "本科",
    period: "2021.09 – 2025.06",
    details: ["GPA 3.57 / 4.5，排名 26 / 177。"],
  },
];

export const internships = [
  {
    organization: "浙江大学计算机辅助设计与图形系统全国重点实验室（CAD&CG）",
    period: "2025.07 – 至今",
    description: [
      "从事三维重建与计算机图形学相关研究，已完成手持式 ",
      {
        text: "RGB-D 实时三维扫描系统",
        href: "/projects/rgbd-dense-reconstruction/",
      },
      "的开发与集成。目前研究基于激光雷达点云的大场景 ",
      { text: "3DGS 分块重建", href: "/projects/large-scene-3dgs/" },
      "及渲染优化。对渲染引擎/游戏开发方向有浓厚兴趣，正在结合 ",
      { text: "GAMES202《高质量实时渲染》", href: "/projects/games202/" },
      "课程进行系统学习与实践。",
    ],
  },
];

export const skills = [
  {
    title: "编程与工程开发",
    description:
      "使用 C++、CUDA 和 Python 开发重建程序，使用 CMake 与 MSVC 构建和调试 C++/CUDA 工程。",
  },
  {
    title: "三维重建",
    description:
      "使用 OpenCV、Eigen 进行图像配准与位姿变换，具备 RGB-D 稠密建图与 3DGS 分块训练经验。",
  },
  {
    title: "图形学与渲染",
    description:
      "使用 CUDA 进行 TSDF 光线投射，基于 WebGL 与 GLSL 实现 Shadow Mapping、PCF 和 PCSS。",
    links: [
      { href: "/notes/graphics-fundamentals/", text: "图形学基础" },
      { href: "/notes/games202-hw1-shadows/#渲染效果", text: "阴影效果对比" },
    ],
  },
  {
    title: "开发环境",
    description:
      "熟练使用 Linux，以 Ubuntu 为主要开发环境，使用 Git 进行版本管理。",
  },
  {
    title: "AI 辅助开发",
    description:
      "熟练使用 Codex 等 AI 编程工具梳理跨模块调用关系、分析编译日志，结合源码和测试验证修改结果。",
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
    name: "浙江省优秀毕业生（本科）、亚（残）运会火炬手、校三好学生、校十佳志愿者、CET-6",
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
      "累计服务 679 小时。对接亚运会组织部，负责校内近 1,800 名志愿者的服装及物资调配。",
  },
];

export const updates: { date?: string; text: string; href?: string }[] = [];
