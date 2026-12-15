---
title: "GAMES202：高质量实时渲染"
description: "学习如何在每帧有限的时间内改善画质，重点关注阴影边缘、间接光照和运动中的噪点。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: true
publish: true
draft: false
kind: "课程实践"
status: "学习中"
stack: ["实时阴影", "全局光照", "基于物理的着色", "降噪"]
role: "课程学习"
order: 100
includeInCV: true
relatedNote: "games202-learning-roadmap"
highlights:
  - "从阴影过滤的采样成本、屏幕空间光照的信息缺失和运动中的历史帧复用三个问题入手学习。"
---

## 从重建到实时渲染

做[大场景 3DGS 重建](./large-scene-3dgs.md)时，我关心场景从不同视角看起来是否自然。转向游戏图形时，我还想弄清楚，在相机、物体和光源都可能移动的情况下，如何让每一帧都保持稳定的画质。

## 学习中的问题

- **实时阴影**。增加阴影过滤的采样数，能改善哪些边缘问题？每帧又会增加多少开销？
- **全局光照**。屏幕空间方法只能利用当前画面中的信息，当物体移出画面后，间接光照会怎样变化？
- **时间域降噪**。物体运动或遮挡关系变化时，怎样判断上一帧的结果能否继续使用？

我把[课程大纲](https://sites.cs.ucsb.edu/~lingqi/teaching/games202.html)中的主题整理成了[学习路线](../notes/games202-learning-roadmap.md)，计划在后续练习中对照不同参数下的画面和耗时。
