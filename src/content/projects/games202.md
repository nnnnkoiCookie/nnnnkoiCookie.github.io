---
title: "GAMES202《高质量实时渲染》"
description: "围绕实时渲染中的画质与性能权衡，学习实时阴影、环境光照、全局光照、基于物理的着色及实时光线追踪等技术，结合课程实践掌握预计算、屏幕空间计算与时空滤波等渲染优化方法。"
pubDatetime: "2026-12-15T00:00:00+08:00"
featured: false
publish: true
draft: false
kind: "课程实践"
status: "学习中"
stack:
  ["实时阴影", "环境光照", "全局光照", "PBR", "实时光线追踪", "抗锯齿与降噪"]
role: "课程学习"
order: 100
includeInCV: false
relatedNote: "games202-hw1-shadows"
relatedNoteLabel: "GAMES202 课程笔记"
---

## Homework 1 · 实时阴影

在课程场景中，对比 Shadow Mapping、固定核 PCF 和 PCSS 的阴影边界。PCF 对深度比较结果进行滤波，PCSS 根据遮挡物与接收面的相对深度估计半影宽度，动态调整滤波范围。

<div class="render-comparison">

- [![地面上的硬阴影](../notes/assets/games202-hw1/shadow-map-01.png) **Shadow Mapping**](../notes/games202-hw1-shadows.md#shadow-mapping-硬阴影)
- [![固定范围过滤的阴影](../notes/assets/games202-hw1/pcf-01.png) **PCF**](../notes/games202-hw1-shadows.md#pcf-阴影过滤)
- [![接触处清晰、远端柔和的阴影](../notes/assets/games202-hw1/pcss-01.png) **PCSS**](../notes/games202-hw1-shadows.md#pcss-软阴影)

</div>

[查看渲染效果与实现过程](../notes/games202-hw1-shadows.md#渲染效果)

## 学习进度

| 专题     | 内容                                                    | 进度          |
| -------- | ------------------------------------------------------- | ------------- |
| 渲染基础 | MVP 变换、光栅化、深度测试、纹理映射与 Blinn–Phong 着色 | 已回顾        |
| 实时阴影 | Shadow Mapping、PCF、PCSS                               | 作业 1 已完成 |
