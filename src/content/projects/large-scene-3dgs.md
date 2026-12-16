---
title: "大场景 3DGS 分布式空地融合重建系统"
summary: "利用航拍影像分块重建浙大西区。镜头从校园全景推近楼群，沿途可以看到屋顶、庭院和运动场。"
description: "研究如何在有限显存下分块训练大场景 3DGS 模型，保留建筑屋顶与立面细节。"
detailIntro: "浙大西区的 3DGS 分块重建结果。漫游至楼群上方时，可以并排查看深度图、彩色图和法线图。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: true
publish: true
draft: false
kind: "研究课题"
status: "研究中"
stack: ["3D Gaussian Splatting", "CUDA", "多视图几何", "空间分块"]
role: "硕士课题"
period: "2026.03 – 至今"
order: 200
includeInCV: true
relatedNote: "3dgs-research-notes"
relatedNoteLabel: "重建笔记"
videos:
  - title: "浙大西区 · 校园漫游"
    id: "campus"
    src: "/videos/3dgs-campus.mp4"
    duration: "00:20"
    caption: "镜头沿道路推近灰顶楼群，绕过庭院，再越过红砖楼群，俯瞰足球场和蓝色球场。"
    chapters:
      - time: "00:06"
        label: "楼群近景"
      - time: "00:08"
        label: "三栏对照"
      - time: "00:17"
        label: "运动场"
highlights:
  - label: "数据采集与定位"
    text: "使用搭载 RTK 模块的无人机采集覆盖超过 2 km² 的实景影像，通过空中三角测量优化相机位姿。"
  - label: "分块与视图选择"
    text: "研究基于有效体素数和候选视图数的负载估计方法，用地面视角补充航拍中遮挡的立面。"
  - label: "阶段成果"
    text: "完成浙大西区的分块重建，沿漫游路线对照深度图、彩色图和法线图，观察屋顶轮廓与立面转角。"
  # 后续可在此补充分块训练耗时、峰值显存和统一测试视角下的质量对比。
---
