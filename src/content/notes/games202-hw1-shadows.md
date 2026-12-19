---
title: "GAMES202《高质量实时渲染》"
description: "围绕高质量实时渲染中的光照、阴影、材质与光线追踪等专题，整理相关算法的数学原理、渲染流程与实现方法，结合课程作业记录渲染效果及性能优化思路。"
pubDatetime: "2026-12-16T16:00:00+08:00"
featured: true
publish: true
draft: false
hideEditPost: true
tags: ["GAMES202", "实时渲染", "WebGL", "GLSL", "阴影"]
---

## 作业 1 · 实时阴影

### 渲染效果

<div class="render-comparison">

- ![Shadow Mapping 生成的地面投影，人物轮廓清晰，边缘有锯齿](./assets/games202-hw1/shadow-map-01.png)
  **Shadow Mapping** 单次深度比较
- ![PCF 采用较大的固定采样半径，接触处与远端的阴影边缘均模糊](./assets/games202-hw1/pcf-01.png)
  **PCF** `stride = 100`
- ![PCSS 生成的阴影在接触处较清晰，远离接触处的半影较宽](./assets/games202-hw1/pcss-01.png)
  **PCSS** 自适应采样半径

</div>

[作业 1](../projects/games202.md) 的三组截图取自同一场景的不同视角。

### 从相机视角到光源视角

顶点经过模型、视图和投影变换（MVP）得到裁剪坐标。裁剪后，经过透视除法和视口变换得到窗口坐标。光栅化时对纹理坐标、法线等属性进行插值。

摄像机视角下的深度测试确定可见表面。对于摄像机可见的着色点，还需在光源视角下进行深度比较，判断该点是否被遮挡。

采用 Blinn–Phong 光照模型，分别计算环境光、漫反射和高光分量。作业中的片元输出颜色为 `phongColor * visibility`，其中 `visibility` 表示光源的可见性。

### Shadow Mapping 硬阴影

**第一次渲染（Light Pass）**

方向光采用正交投影。在 `DirectionalLight` 的 `CalcLightMVP` 函数中计算光源的 MVP 矩阵，将模型顶点变换到光源的裁剪空间。渲染时，阴影贴图（Shadow Map）的每个纹素记录该位置距光源最近的表面深度。

```js
mat4.lookAt(viewMatrix, this.lightPos, this.focalPoint, this.lightUp);
mat4.ortho(projectionMatrix, -100, 100, -100, 100, 0.01, 400);
mat4.multiply(lightMVP, projectionMatrix, viewMatrix);
mat4.multiply(lightMVP, lightMVP, modelMatrix);
```

**第二次渲染（Camera Pass）**

将当前片元在光源裁剪空间中的坐标 `shadowCoord.xyz` 除以 `w`，得到归一化设备坐标（NDC）。将三个分量由 `[-1, 1]` 映射到 `[0, 1]`，用 `uvz.xy` 采样阴影贴图，将 `uvz.z` 与采样得到的深度值比较。

```glsl
vec3 ndc = shadowCoord.xyz / shadowCoord.w;
vec3 uvz = ndc * 0.5 + 0.5;
float closest = unpack(texture2D(shadowMap, uvz.xy));
float visibility = uvz.z > closest + 0.005 ? 0.0 : 1.0;
```

当 `uvz.z > closest + bias` 时，当前片元被遮挡，可见性为 0。否则可见性为 1。

**深度偏移（Bias）**　此处取 `0.005`。偏移量过小，表面容易出现自阴影条纹（Shadow Acne）。偏移量过大，阴影与物体的接触处会出现间隙（Peter Panning）。

<figure class="render-example">

![人物发梢和裙摆在地面上的投影边缘呈阶梯状](./assets/games202-hw1/shadow-map-02.png)

<figcaption>Shadow Mapping · 阴影边缘存在明显锯齿。</figcaption>
</figure>

### PCF 阴影过滤

PCF（Percentage-Closer Filtering）**先逐点比较深度，再对比较结果取平均**。若先对深度值取平均，再进行一次深度比较，结果仍为 0 或 1。

以 3 × 3 的采样窗口为例，若 6 个采样点通过深度比较，其余 3 个被遮挡，则可见性为 6 / 9 ≈ 0.67。

采用泊松盘采样（Poisson Disk Sampling）生成采样偏移量，各采样点的权重相同。

```glsl
float radius = stride / shadowMapSize;
vec2 sampleUV = uvz.xy + poissonDisk[i] * radius;
float depth = unpack(texture2D(shadowMap, sampleUV));
visibility += uvz.z <= depth + bias ? 1.0 : 0.0;
```

以上为一次采样的计算过程。循环结束后，将 `visibility` 除以 `NUM_SAMPLES`，得到当前片元的可见性。

**采样点数与采样半径**

- `NUM_SAMPLES` 为采样点数。取 `NUM_SAMPLES = 100` 时，每个片元进行 100 次深度比较。
- `stride` 控制采样范围。阴影贴图分辨率为 2048 × 2048，UV 空间中的采样半径为 `stride / 2048`。

| 用途     | 采样参数       | UV 采样半径         |
| -------- | -------------- | ------------------- |
| 代码示例 | `stride = 5`   | 5 / 2048 ≈ 0.0024   |
| 演示效果 | `stride = 100` | 100 / 2048 ≈ 0.0488 |

演示效果的采样半径为代码示例的 20 倍。

<figure class="render-example">

![大范围 PCF 过滤后，人物与地面接触处的阴影细节模糊](./assets/games202-hw1/pcf-02.png)

<figcaption>PCF · 增大固定采样半径后，阴影边缘整体变宽，接触处的细节模糊。</figcaption>
</figure>

### PCSS 软阴影

固定半径的 PCF 无法根据遮挡物与接收面之间的距离调整半影宽度。PCSS（Percentage-Closer Soft Shadows）根据估计的半影宽度调整 PCF 的采样半径，实现接触硬化阴影（Contact Hardening Shadows）。

1. **搜索遮挡物（Blocker Search）**　在阴影贴图的采样范围内，筛选出比接收点更靠近光源的样本，计算遮挡物的平均深度。若未找到遮挡物，则可见性为 1。
2. **估计半影宽度（Penumbra Estimation）**　根据光源大小、遮挡物平均深度和接收点深度估计半影宽度。其他条件相同时，遮挡物越靠近接收面，半影越窄。
3. **PCF 过滤**　将半影宽度换算为阴影贴图上的采样半径，逐点比较深度，对比较结果取平均。

<figure class="render-example">

![PCSS 渲染结果中，人物与地面接触处的阴影边缘清晰，远端的半影较宽](./assets/games202-hw1/pcss-02.png)

<figcaption>PCSS · 半影宽度随遮挡物与接收面之间的距离变化。</figcaption>
</figure>

### 三种方法的差别

| 方法           | 可见性的计算                            | 渲染效果                                       |
| -------------- | --------------------------------------- | ---------------------------------------------- |
| Shadow Mapping | 单次深度比较                            | 轮廓清晰，斜边容易出现锯齿                     |
| PCF            | 在固定范围内多次比较并取平均            | 边缘平滑，采样半径过大时接触处模糊             |
| PCSS           | 搜索遮挡物，估计半影宽度后进行 PCF 过滤 | 接触处较清晰，遮挡物与接收面间距增大时半影变宽 |

### 参考资料

- [GAMES202 课程主页与实时阴影课件](https://sites.cs.ucsb.edu/~lingqi/teaching/games202.html)
- [GPU Gems 第 11 章 · Shadow Map Antialiasing](https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing)
- [Randima Fernando · Percentage-Closer Soft Shadows](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)
