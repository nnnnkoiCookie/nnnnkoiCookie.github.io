---
title: "大场景 3DGS 分块重建系统"
summary: "基于无人机航拍影像，分区训练 3D 高斯模型并合并为统一场景。重建结果还原了浙江大学西区的建筑群布局和道路走向，单体建筑的屋顶轮廓清晰可辨。"
description: "针对大场景 3DGS 整体训练的显存限制，采用分块训练与局部模型合并的方法，完成浙江大学西区三维重建。"
detailIntro: "基于浙江大学西区的无人机航拍影像，按点云分布划分场景，为各分块筛选训练视图，独立训练后合并局部高斯模型。重建场景中可辨识建筑群布局、道路走向及屋顶轮廓，支持在同一视角下对照彩色图、深度图与法线图。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: true
publish: true
draft: false
kind: "研究课题"
status: "研究中"
stack: ["Python", "C++", "CUDA", "PyTorch", "COLMAP", "OpenGL"]
role: "课题研究"
period: "2026.03 – 至今"
order: 200
includeInCV: true
videos:
  - title: "浙大西区三维重建结果（RGB、深度与法线）"
    id: "campus"
    shortcut: "重建结果"
    src: "/videos/3dgs-campus.mp4"
    duration: "00:20"
highlights:
  - label: "航拍数据处理"
    text: "使用搭载 RTK 模块的无人机采集航拍影像，航拍覆盖范围超过 2 km²。通过空中三角测量优化相机位姿。"
  - label: "分块重建与可视化"
    text: "根据点云分布划分场景，完成训练视图筛选、分块训练及局部高斯模型合并，支持同一视角下的彩色、深度与法线渲染。"
---
