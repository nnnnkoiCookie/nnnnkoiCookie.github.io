/** Public information shared by the homepage and online CV. */
export const interests = ["三维重建、图形算法", "实时渲染与游戏引擎开发"];

export const profile = {
  name: "胡晓伟",
  englishName: "Hu Xiaowei",
  headline: "计算机科学与技术硕士在读",
  target: interests.join("、"),
  intro:
    "胡晓伟，浙江理工大学计算机科学与技术硕士研究生，在浙江大学计算机辅助设计与图形系统全国重点实验室实习。研究大场景 3DGS 重建，使用 C++ 和 CUDA 开发 RGB-D 实时稠密重建系统。",
  github: "https://github.com/nnnnkoiCookie",
  email: "HuXiaowei_200211@163.com",
  location: "",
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
    period: "2025.07 – 至今",
  },
];

export const skills = [
  {
    title: "编程与开发",
    description:
      "使用 C++、CUDA 和 Python 开发三维重建程序，使用 CMake 与 MSVC 构建 Windows 工程，熟悉 Linux、Git。",
  },
  {
    title: "三维重建",
    description:
      "使用 OpenCV、Eigen 处理图像配准与相机位姿变换，基于体素哈希与 TSDF 实现 RGB-D 稠密建图，具备大场景 3DGS 分块训练及模型合并经验。",
  },
  {
    title: "图形学与实时渲染",
    description:
      "使用光线投射渲染隐式表面，使用 Marching Cubes 提取三角网格。在 GAMES202 课程框架中使用 WebGL 和 GLSL 实现 Shadow Mapping、PCF 与 PCSS。",
    links: [
      { href: "/notes/graphics-fundamentals/", text: "图形学基础" },
      { href: "/notes/games202-hw1-shadows/#渲染效果", text: "阴影效果对比" },
    ],
  },
  {
    title: "英语能力",
    description: "CET-4 563 分，CET-6 437 分。",
  },
];

export const awards = [
  { category: "荣誉称号", name: "浙江省优秀毕业生（本科）", result: "省级" },
  { category: "学科竞赛", name: "“挑战杯”", result: "省级银奖" },
  { category: "奖学金", name: "浙江省政府奖学金", result: "获奖 2 次" },
  { category: "奖学金", name: "浙江省“尚德学子”奖学金", result: "省级" },
  { category: "奖学金", name: "校一等奖学金", result: "获奖 3 次" },
  { category: "科研项目", name: "浙江省新苗人才项目", result: "已结题" },
  { category: "知识产权", name: "软件著作权", result: "3 项" },
  { category: "知识产权", name: "专利", result: ["1 项实审中", "1 项在投"] },
];

export const campusExperiences = [
  {
    title: "本科班长",
    period: "2021.09 – 2025.06",
    description:
      "获评校三好学生，多次获评校优秀学生干部。所在班级获校级“优良学风班级”称号。",
  },
  {
    title: "杭州亚运会、亚残运会志愿服务",
    period: "2023.10 – 2024.05",
    description: "担任火炬手，负责校内近 1,800 名志愿者的服装及物资调配。",
  },
];

export const volunteerTotal = "679 小时，获评校十佳志愿者。";

export const updates: { date?: string; text: string; href?: string }[] = [];
