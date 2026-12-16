---
title: "基于 ORB-SLAM2 与体素哈希的 RGB-D 实时稠密重建系统"
summary: "将 Azure Kinect、ORB-SLAM2 与 CUDA 稠密建图模块集成到 Windows 扫描程序中。扫描时实时预览表面，结束后导出彩色网格。已完成约 1,000 m² 的室内重建。"
description: "开发 Windows 室内扫描系统，在 RTX 3070 Laptop GPU 上完成约 1,000 m² 的室内重建。"
detailIntro: "在 Windows 上集成 Azure Kinect、ORB-SLAM2 和 CUDA 稠密建图模块，支持扫描时预览三维表面、扫描后导出彩色网格。在 RTX 3070 Laptop GPU 上完成约 1,000 m² 的室内重建。"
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
detailLink:
  title: "Windows 编译笔记"
  href: "https://blog.csdn.net/nnnnkoi/article/details/155109199"
videos:
  - title: "现场跟拍 · 完整版"
    id: "follow"
    group: "扫描过程"
    src: "/videos/rgbd-follow.mp4"
    duration: "03:31"
    caption: "跟随操作人员沿走廊移动，观察笔记本上的相机输入和实时重建画面。"
  - title: "工作台实拍 · 实时扫描"
    id: "workstation"
    group: "扫描过程"
    src: "/videos/rgbd-scan.mp4"
    duration: "01:51"
    caption: "左侧显示相机采集的彩色图和深度图，右侧同步显示表面、深度、法线和融合颜色。"
  - title: "实验室走廊 · 整体重建"
    id: "corridor"
    group: "重建结果"
    src: "/videos/rgbd-hall.mp4"
    duration: "00:22"
    caption: "从走廊内逐步拉远，查看两侧墙面、门洞与走廊的整体布局。"
  - title: "走廊漫游 · 近景"
    id: "walkthrough"
    group: "重建结果"
    src: "/videos/rgbd-corridor.mp4"
    duration: "00:13"
    caption: "视角靠近门口后退回，再沿走廊向前移动，查看墙面、门框和尽头的绿植。"
  - title: "实验室小房间 · 室内重建"
    id: "room"
    group: "重建结果"
    src: "/videos/rgbd-room.mp4"
    duration: "00:40"
    caption: "旋转模型查看房间布局，再进入室内观察柜体、墙面展板和条形吊顶。"
    chapters:
      - time: "00:14"
        label: "柜体与显示器"
      - time: "00:36"
        label: "室内视角"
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
# 后续在下方正文补充系统架构、位姿跟踪、稠密建图、渲染与导出、实验结果。
---
