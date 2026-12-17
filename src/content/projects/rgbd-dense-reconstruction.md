---
title: "基于 ORB-SLAM2 与体素哈希的 RGB-D 实时稠密重建系统"
summary: "基于 ORB-SLAM2 估计相机位姿，利用体素哈希与 CUDA 融合多帧深度和颜色，支持实时表面渲染与彩色网格导出。"
description: "负责 Windows 平台 RGB-D 实时稠密重建系统的开发与集成，完成千平方米级室内场景重建。"
detailIntro: "系统以手持 RGB-D 相机采集的彩色图和深度图为输入。ORB-SLAM2 估计相机位姿，CUDA 建图模块在统一的世界坐标系下融合深度与颜色。扫描时直接渲染距离场，扫描结束后从全局体素地图中提取三角网格。系统已完成千平方米级室内场景重建。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: true
publish: true
draft: false
kind: "工程项目"
status: "已完成"
role: "系统开发与集成"
period: "2025.09 – 2025.11"
stack: ["C++", "CUDA", "OpenCV", "Eigen", "CMake"]
order: 180
includeInCV: true
benchmark:
  platform: "RTX 3070 Laptop GPU"
  fps: 35
relatedNote: "orb-slam2-windows-build"
relatedNoteLabel: "Windows 编译笔记"
videos:
  - title: "室内 RGB-D 连续扫描实录"
    id: "follow"
    shortcut: "实时扫描"
    group: "扫描过程"
    src: "/videos/rgbd-follow.mp4"
    duration: "03:31"
  - title: "工作台场景实时扫描"
    id: "workstation"
    group: "扫描过程"
    src: "/videos/rgbd-scan.mp4"
    duration: "01:51"
  - title: "实验室走廊整体重建结果"
    id: "corridor"
    shortcut: "重建结果"
    group: "重建结果"
    src: "/videos/rgbd-hall.mp4"
    duration: "00:22"
  - title: "走廊局部几何细节"
    id: "walkthrough"
    group: "重建结果"
    src: "/videos/rgbd-corridor.mp4"
    duration: "00:13"
  - title: "实验室房间三维重建结果"
    id: "room"
    group: "重建结果"
    src: "/videos/rgbd-room.mp4"
    duration: "00:40"
highlights:
  - label: "图像采集与配准"
    text: "通过 K4A 接口采集配对的彩色图和深度图，依据标定参数将深度图重投影至彩色相机平面，按有效视场裁剪图像并修正主点坐标。"
  - label: "位姿跟踪与融合控制"
    text: "使用 ORB-SLAM2 估计相机位姿，将相机坐标系到世界坐标系的变换与同帧 RGB-D 数据传入建图模块。位姿为空时暂停融合，连续多帧返回非空位姿后恢复融合。"
  - label: "稀疏体素管理"
    text: "采用体素哈希管理 8 × 8 × 8 体素块，沿深度射线在观测表面附近按需分配存储空间，筛选当前视锥内的非空块参与融合。"
  - label: "CUDA 并行融合"
    text: "将候选块内的体素并行投影至当前深度图，根据观测深度与体素深度之差加权更新截断有符号距离场（TSDF），对颜色进行指数平滑。"
  - label: "表面渲染与网格提取"
    text: "通过光线投射定位 TSDF 零等值面，实时显示着色表面、深度、法线和融合颜色。扫描结束后使用 Marching Cubes 提取彩色三角网格，导出为 PLY 文件。"
---

## 图像配准与位姿传递

从同一采集包中读取两路图像，分别进行彩色图去畸变及深度图到彩色相机平面的重投影。将两路图像裁剪至 800 × 720，按裁剪偏移量修正建图主点坐标。跟踪与建图模块分别将毫米深度换算为米。

ORB-SLAM2 输出世界坐标系到相机坐标系的变换 T<sub>cw</sub>。分配体素块时，使用逆变换 T<sub>wc</sub> 将深度观测映射到世界坐标系。融合时，使用 T<sub>cw</sub> 将体素中心投影到当前深度图，读取对应像素的深度与颜色。

主程序按帧判断是否执行稠密融合。位姿矩阵为空时暂停融合并重置计数器，随后连续跳过 10 帧返回非空位姿的图像，第 11 帧位姿仍非空时恢复融合。等待期间若位姿再次为空，则重新计数。

## 稀疏体素分配与 CUDA 并行融合

体素间距设为 1 cm，每个体素块包含 8 × 8 × 8 个体素。GPU 预分配体素池，按三维整数块坐标建立哈希索引。分配阶段按像素并行，沿深度射线遍历观测表面截断范围内的体素块，仅为缺失块分配存储位置。

按当前相机视锥筛选非空块，将候选块索引写入连续数组。融合阶段以一个 CUDA 线程块处理一个体素块，512 个线程分别更新对应体素。几何距离按累计权重融合，颜色在首次写入后按 80% 历史颜色与 20% 当前观测更新。

## 实时渲染与网格导出

在虚拟相机视角下逐像素投射射线，利用三线性插值采样 TSDF，在距离值由正变负的区间内细化交点。根据距离场梯度计算表面法线，通过 OpenCV 显示着色表面、深度、法线及融合颜色。

扫描结束后，Marching Cubes 遍历全局哈希表中的非空体素块，根据八个角点的距离符号确定三角形拓扑，沿异号边插值求取顶点位置，导出包含顶点颜色和面索引的 PLY 文件。

## Windows 工程集成

使用 CMake 生成 Visual Studio 2022 工程，配置 x64 Release 下的第三方库路径与 MSVC 运行库，分别构建跟踪模块和 CUDA 稠密建图模块，链接生成扫描程序。
