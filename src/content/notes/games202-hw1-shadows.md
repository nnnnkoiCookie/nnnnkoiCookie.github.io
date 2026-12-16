---
title: "GAMES202｜Homework 1：实时阴影的实现与效果对比"
description: "在 WebGL 中实现 Shadow Mapping、PCF 和 PCSS。从脚边到影子末端，观察深度比较、采样范围和遮挡距离怎样影响阴影边缘。"
pubDatetime: "2026-12-16T16:00:00+08:00"
featured: true
publish: true
draft: false
hideEditPost: true
tags: ["GAMES202", "实时渲染", "WebGL", "GLSL", "阴影"]
---

在 [GAMES202《高质量实时渲染》](../projects/games202.md) 的作业 1 中，我用 JavaScript 和 GLSL 在 WebGL 里实现了三种阴影效果。我最关心的是，怎样让脚边的轮廓保持清晰，又让远处的发梢投影逐渐变软？

## 渲染效果

<div class="render-comparison">

- ![硬阴影下，两个人物在地面上投出轮廓清晰的暗影](./assets/games202-hw1/shadow-map-01.png)
  **Shadow Mapping** 单次深度比较
- ![PCF 使用较大的固定采样范围，脚边和远处的阴影都变得柔和](./assets/games202-hw1/pcf-01.png)
  **PCF** 固定范围过滤
- ![PCSS 下，靠近人物的阴影较实，远端的轮廓逐渐变软](./assets/games202-hw1/pcss-01.png)
  **PCSS** 随距离调整半影

</div>

三组截图取自同一场景的不同视角。点击图片可以放大，重点看阴影边缘的过渡。

## 从相机视角到光源视角

渲染管线里，顶点经过模型、观察和投影变换（MVP），再经透视除法和视口变换映射到屏幕。光栅化生成片元，插值得到纹理坐标、法线等属性。深度测试决定相机能看见哪一层表面。

在这个场景里，我用 Blinn–Phong 模型计算环境光、漫反射和高光。一个片元能被相机看到，光源却未必能照到它。要判断地面上某一点是否落在阴影里，还要从光源的视角再看一次。

## Shadow Mapping 硬阴影

**第一遍，从光源看。** 在 `DirectionalLight` 的 `CalcLightMVP` 中，我用正交投影描述方向光的观察范围。先把模型顶点变换到光源的裁剪空间，再把每个纹素对应的最近深度存进阴影贴图。

```js
mat4.lookAt(viewMatrix, this.lightPos, this.focalPoint, this.lightUp);
mat4.ortho(projectionMatrix, -100, 100, -100, 100, 0.01, 400);
mat4.multiply(lightMVP, projectionMatrix, viewMatrix);
mat4.multiply(lightMVP, lightMVP, modelMatrix);
```

**第二遍，从相机看。** 我把当前片元对应的光源裁剪空间齐次坐标 `shadowCoord` 除以 `w`，得到归一化设备坐标（NDC）。再把三个分量从 `[-1, 1]` 映射到 `[0, 1]`，用 `xy` 查贴图，用 `z` 比较深度。

```glsl
vec3 ndc = shadowCoord.xyz / shadowCoord.w;
vec3 uvz = ndc * 0.5 + 0.5;
float closest = unpack(texture2D(shadowMap, uvz.xy));
float visibility = uvz.z > closest + 0.005 ? 0.0 : 1.0;
```

如果当前片元比贴图里记录的表面更远，就说明光线先碰到了别的表面。这里的 `0.005` 是这次实验用的深度偏移（Bias），用于减轻表面把自己判成遮挡物时出现的条纹。偏移过大又可能让阴影和脚底分离。

<figure class="render-example">

![从背面观察硬阴影，地面上的发梢和裙摆投影有明显的硬边](./assets/games202-hw1/shadow-map-02.png)

<figcaption>硬阴影 · 发梢和裙摆的轮廓直接投到地面上，边缘能看到台阶。</figcaption>
</figure>

## PCF 阴影过滤

硬阴影的每次判断只有 0 和 1 两种结果。即使先把附近的深度值平均，再做一次比较，最后也只会得到 0 或 1。我改用 PCF（Percentage Closer Filtering），**先逐点比较深度，再平均比较结果**。

在一个 3 × 3 的采样窗口里，假设有 6 个位置通过了深度比较，其余 3 个被遮挡，最终可见性就是 6 / 9 ≈ 0.67。这样，阴影边缘就有了从暗到亮的过渡。

实际实现中，我用泊松盘采样生成偏移，在阴影贴图上逐点比较，所有样本等权参与平均。

```glsl
float radius = stride / shadowMapSize;
vec2 sampleUV = uvz.xy + poissonDisk[i] * radius;
float depth = unpack(texture2D(shadowMap, sampleUV));
visibility += uvz.z <= depth + bias ? 1.0 : 0.0;
```

这段代码展示一次采样。循环结束后，再用可见样本数除以总采样数。

**采样数量和采样范围是两个参数。** `NUM_SAMPLES` 决定一次过滤要做多少次比较，`stride` 决定采样点能分布到多远。我的阴影贴图分辨率为 2048 × 2048，笔记里记录了两组不同的范围。

| 记录     | stride | UV 采样半径         |
| -------- | ------ | ------------------- |
| 代码示例 | 5      | 5 / 2048 ≈ 0.0024   |
| 效果截图 | 100    | 100 / 2048 ≈ 0.0488 |

出图时我用了 100 个采样点，采样半径是代码示例的 20 倍。

<figure class="render-example">

![从上方看大范围 PCF 过滤，角色脚边与远端的影子都有很宽的过渡带](./assets/games202-hw1/pcf-02.png)

<figcaption>PCF · 放大固定采样范围后，影子末端变软，脚边的细节也一起模糊了。</figcaption>
</figure>

## PCSS 软阴影

我希望脚底接触地面的位置依然清晰，同时让离地较高的发梢投出更柔和的影子。为此，我在作业中实现了 PCSS（Percentage Closer Soft Shadows），让每个着色点根据遮挡关系选择过滤范围。

1. **搜索遮挡物**。在阴影贴图的邻域内，找出比接收点更靠近光源的样本，计算它们的平均深度。
2. **估计半影宽度**。结合光源大小、遮挡物平均深度和接收点深度，估计阴影边缘的过渡范围。其他条件相同时，遮挡物越靠近接收面，半影越窄。
3. **执行 PCF**。按估计出的范围采样，平均深度比较结果，得到当前片元的可见性。

<figure class="render-example">

![背光视角下两个角色的 PCSS 阴影，近处轮廓较紧，远端轮廓有柔和的过渡](./assets/games202-hw1/pcss-02.png)

<figcaption>PCSS · 沿着地面从脚边看到影子末端，能观察到边缘宽度的变化。</figcaption>
</figure>

## 三种方法的差别

| 方法           | 如何计算可见性               | 画面表现                         |
| -------------- | ---------------------------- | -------------------------------- |
| Shadow Mapping | 比较一次深度                 | 轮廓清晰，斜边容易出现锯齿       |
| PCF            | 在固定范围内多次比较并取平均 | 边缘平滑，范围过大时脚边也会模糊 |
| PCSS           | 搜索遮挡物，估计半影后再过滤 | 接触处较清晰，远处渐软           |

再看开头的三张图，固定范围的 PCF 能减轻锯齿，但把范围调大后，脚边也会变模糊。PCSS 多做了一次遮挡物搜索，用估计出的半影宽度控制采样范围，让脚边和发梢的投影呈现出不同的软硬程度。

## 参考资料

- [GAMES202 课程主页与实时阴影课件](https://sites.cs.ucsb.edu/~lingqi/teaching/games202.html)
- [GPU Gems 第 11 章 · Shadow Map Antialiasing](https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing)
- [Randima Fernando · Percentage-Closer Soft Shadows](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)
