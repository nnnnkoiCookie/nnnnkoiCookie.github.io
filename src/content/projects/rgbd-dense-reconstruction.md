---
title: "RGB-D 实时三维扫描仪：ORB-SLAM2 与体素哈希"
summary: "将 Azure Kinect、ORB-SLAM2 与 CUDA 稠密建图模块集成到 Windows 扫描程序中。扫描时实时预览表面，结束后导出彩色网格。已完成约 1,000 m² 的室内重建。"
description: "开发 Windows 室内扫描系统，在 RTX 3070 Laptop GPU 上完成约 1,000 m² 的室内重建。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: true
publish: true
draft: false
kind: "工程项目"
status: "已完成"
role: "系统开发"
period: "2025.09 – 2025.11"
stack: ["C++", "CUDA", "OpenCV", "Eigen", "CMake"]
order: 180
includeInCV: true
videos:
  - title: "走廊漫游"
    src: "/videos/rgbd-corridor.mp4"
    duration: "00:13"
    caption: "从整体网格进入走廊，沿门框、墙面和地面观察重建出的空间结构。"
  - title: "实时扫描全过程"
    src: "/videos/rgbd-scan.mp4"
    duration: "01:51"
    caption: "左侧是相机采集的彩色图和深度图，右侧是表面、深度、法线和融合颜色。约 01:05 转向走廊，可对照输入与重建结果。"
highlights:
  - label: "工程集成"
    text: "用 CMake 和 MSVC 构建 ORB-SLAM2 及其依赖，统一运行库配置，接入 CUDA 建图模块。"
  - label: "数据与位姿"
    text: "将 Azure Kinect 深度图对齐至彩色视角，裁剪共同视场。将跟踪位姿求逆后传给建图模块，位姿为空时暂停融合。"
  - label: "稠密建图"
    text: "用体素哈希索引表面附近的 8³ 体素块，在 GPU 上增量更新截断有符号距离场（TSDF）和颜色。"
  - label: "渲染与导出"
    text: "用光线投射查找 TSDF 零交点，实时预览表面与法线。扫描结束后用 Marching Cubes 导出彩色 PLY 网格。"
  # 后续可在此补充相同输入、硬件与分辨率下的端到端耗时及峰值显存。
---

## 同一扇门的多次观测，怎样落在一起

从房间走向走廊的过程中，相机会从不同角度反复看到同一个门框。要把这些观测融合成一处表面，先要确定每个深度值对应哪个彩色像素，再确定这一帧相机在房间里的位置。

我用 Azure Kinect 采集配对的彩色图和深度图，依据标定参数将深度重投影到彩色视角，再裁剪两幅图的共同区域。跟踪和建图分别读取原始深度，按同一尺度从毫米换算到米。

ORB-SLAM2 输出的是从世界坐标到相机坐标的变换。建图模块需要相机在世界坐标系中的位姿，因此我先将矩阵求逆，再通过 Eigen 转换到 CUDA 接口使用的矩阵格式。

当跟踪返回空矩阵时，系统暂停写入地图。连续 10 帧收到非空位姿后，下一帧才尝试恢复融合。这段等待能避开跟踪刚恢复的过渡帧，位姿是否准确还要结合重建结果判断。

## 只为观测到的表面分配体素块

一段走廊里，墙面和地面之间的大部分空间都是空的。系统用体素哈希把三维块坐标映射到 GPU 上的体素池，只在观测表面附近分配块。每块包含 **8 × 8 × 8** 个体素。

融合时，CUDA 内核将可见块内的体素投影到当前深度图，比较观测深度与体素深度，并按权重更新截断有符号距离场（TSDF）和颜色。多次扫过同一面墙时，新观测会继续更新已有体素。

## 扫描中看表面，结束后取网格

- **在线预览**　通过光线投射（Ray Casting）沿每个像素的视线采样 TSDF，寻找第一个有效的零交点。用交点位置生成深度图，用距离场梯度估计法线，再结合光照显示表面起伏。
- **网格导出**　退出扫描程序时，用 Marching Cubes 遍历已分配的体素块，在等值面上生成三角形，写入彩色 PLY 文件。走廊漫游展示了导出后可以从其他视角观察的几何结构。

## Windows 构建记录

我用 Visual Studio 2022 和 CMake 分别构建 DBoW2、g2o、Pangolin 等依赖，核对 x64 目标架构、Release 配置和 MSVC 运行库选项。早期独立构建 ORB-SLAM2 的过程记录在[《Windows环境下编译ORB-SLAM2》](https://blog.csdn.net/nnnnkoi/article/details/155109199)。
