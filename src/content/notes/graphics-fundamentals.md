---
title: "计算机图形学基础"
description: "从三维场景的几何表示到二维图像的生成，系统梳理计算机图形学中的数学基础、渲染管线与光照模型，涵盖空间变换、光栅化、采样与抗锯齿、纹理映射、光线追踪及曲线与曲面等内容。"
pubDatetime: "2026-12-17T12:00:00+08:00"
featured: false
publish: true
draft: false
hideEditPost: true
tags: ["计算机图形学", "坐标变换", "光栅化", "实时渲染"]
---

<nav class="note-index" aria-label="章节目录">

- [齐次坐标](#1齐次坐标homogeneous-coordinates)
- [MVP 变换](#2mvp-矩阵变换model-view-projection)
- [四元数](#3四元数quaternion)
- [投影变换](#4投影变换projection)
- [光栅化](#5光栅化rasterization)
- [深度测试](#6深度测试z-buffer)
- [采样与纹理](#7采样抗锯齿及纹理映射)
- [光照与着色](#8光照和着色shading)
- [阴影](#9阴影与可见性visibility)
- [光线追踪](#10光线求交与路径追踪)
- [曲线与曲面](#11几何表示曲线和曲面)
- [知识点速查](#12知识点速查)

</nav>

**图形渲染管线（Graphics Pipeline）**

以绘制三角形为例，输入为顶点属性和顶点索引。顶点属性包括位置、法线、纹理坐标等。

1. **顶点处理**　顶点着色器（Vertex Shader）进行 MVP 变换，输出裁剪坐标及待插值的属性。
2. **图元装配与裁剪**　按索引将顶点组成三角形，在裁剪空间内裁剪。对保留的顶点进行透视除法和视口变换，得到窗口坐标。
3. **光栅化**　判断三角形覆盖哪些采样点，计算深度，对纹理坐标、法线等属性进行插值。
4. **片元着色**　片元着色器（Fragment Shader）根据插值后的属性进行纹理采样、光照计算，输出颜色等数据。
5. **逐样本操作**　按设置进行模板测试、深度测试及颜色混合，更新帧缓冲（Framebuffer）。

同一像素位置可以产生多个片元。两个不透明三角形相互遮挡时，最终显示的颜色还取决于深度测试的结果。满足提前深度测试的条件时，部分片元可在着色前剔除。

用列向量表示坐标，变换矩阵左乘。按 OpenGL 常用的右手视图坐标系，摄像机位于原点，朝向 −Z，Y 轴向上。NDC 的深度范围取 [−1, 1]，窗口深度范围取 [0, 1]。

## 1、齐次坐标（Homogeneous Coordinates）

二维平面内，点 $(x,y)$ 平移后为 $(x+t_x,y+t_y)$。任意 $2\times 2$ 矩阵乘零向量，结果仍为零向量，无法将原点平移到其他位置。

增加一维，令 $w=1$，可将平移写成矩阵乘法。

$$
\begin{bmatrix}
1&0&t_x\\
0&1&t_y\\
0&0&1
\end{bmatrix}
\begin{bmatrix}x\\y\\1\end{bmatrix}
=
\begin{bmatrix}x+t_x\\y+t_y\\1\end{bmatrix}
$$

同理，三维空间中可用 $4\times 4$ 矩阵统一表示旋转、缩放、切变和平移。设 $A$ 为变换的线性部分，$\mathbf t$ 为平移向量，则

$$
\begin{bmatrix}A&\mathbf t\\\mathbf 0^T&1\end{bmatrix}
\begin{bmatrix}\mathbf p\\w\end{bmatrix}
=
\begin{bmatrix}A\mathbf p+w\mathbf t\\w\end{bmatrix}
$$

a. **点**　取 $w=1$，变换结果为 $A\mathbf p+\mathbf t$。<br>
b. **方向向量**　取 $w=0$，变换结果为 $A\mathbf p$，平移项为 0。

两个点相减，最后一维为 $1-1=0$。若两点同时平移 $\mathbf t$，则

$$
(\mathbf p_2+\mathbf t)-(\mathbf p_1+\mathbf t)=\mathbf p_2-\mathbf p_1
$$

**齐次坐标的等价性**　非零齐次坐标同时乘以任意非零常数，表示同一个射影点。$w\ne0$ 时，将各分量除以 $w$ 即可得到对应的笛卡尔坐标。

$$
(x,y,z,w)\sim\left(\frac{x}{w},\frac{y}{w},\frac{z}{w},1\right)
$$

例如 $(2,4,6,2)$ 和 $(1,2,3,1)$ 表示同一个点。

**平行线与无穷远点**　在二维射影平面内，直线 $ax+by+c=0$ 的齐次形式为 $ax+by+cw=0$。记直线为 $\ell=(a,b,c)^T$，点为 $\mathbf p=(x,y,w)^T$，点在直线上满足 $\ell^T\mathbf p=0$。

两条不同直线的交点可由叉乘求得。以 $x=1$ 和 $x=2$ 为例。

$$
\begin{gathered}
\ell_1=(1,0,-1)^T,\quad \ell_2=(1,0,-2)^T\\
\mathbf p=\ell_1\times\ell_2=(0,1,0)^T
\end{gathered}
$$

交点的 $w=0$，对应沿 Y 轴方向的无穷远点。此时不能再除以 $w$。

### 点乘和叉乘

- **点乘（Dot Product）**　$a\cdot b=\lVert a\rVert\,\lVert b\rVert\cos\theta$。b 为单位向量时，结果为 a 在 b 方向上的有符号投影长度。两个非零向量垂直时点乘为 0。
- **叉乘（Cross Product）**　方向由右手定则确定，模长为两向量所构成平行四边形的面积。三角形 ABC 的面积为 ‖(B − A) × (C − A)‖ / 2。交换 B、C，面积不变，非退化三角形的法线反向。
- 计算二维三角形时，取叉乘结果的 Z 分量 $a_x b_y-a_y b_x$，根据正负判断点在有向边的哪一侧。

将叉乘写成矩阵乘法，$a\times b=[a]_\times b$。交换两个向量的顺序，有 $b\times a=-a\times b$。

$$
[a]_\times=
\begin{bmatrix}
0&-a_z&a_y\\
a_z&0&-a_x\\
-a_y&a_x&0
\end{bmatrix}
$$

## 2、MVP 矩阵变换（Model-View-Projection）

以同一个顶点为例。模型矩阵 $M$ 确定顶点在世界坐标系下的位置，视图矩阵 $V$ 将其变换到摄像机坐标系，投影矩阵 $P$ 得到裁剪坐标。

| 变换       | 输入     | 输出     | 对应操作                       |
| ---------- | -------- | -------- | ------------------------------ |
| Model      | 本地坐标 | 世界坐标 | 调整模型的位置、姿态和大小     |
| View       | 世界坐标 | 视图坐标 | 对摄像机位姿求逆               |
| Projection | 视图坐标 | 裁剪坐标 | 正交投影或透视投影             |
| 透视除法   | 裁剪坐标 | NDC      | xyz 分别除以 w                 |
| 视口变换   | NDC      | 窗口坐标 | 视口原点、宽度、高度和深度范围 |

各位置均用齐次列向量表示。矩阵从右向左依次作用于顶点。

$$
\begin{aligned}
p_{\mathrm{world}}&=M p_{\mathrm{local}}\\
p_{\mathrm{view}}&=V p_{\mathrm{world}}\\
p_{\mathrm{clip}}&=P p_{\mathrm{view}}=PVM p_{\mathrm{local}}
\end{aligned}
$$

### 2.1　模型矩阵（Model）

$$
p_{world}=Mp_{local}=TRS\,p_{local}
$$

以 M = TRS 为例，实际作用到顶点上的顺序为**缩放、旋转、平移**。

绕 Z 轴旋转 θ，X、Y 轴的单位向量分别变为 (cos θ, sin θ, 0)、(−sin θ, cos θ, 0)，即旋转矩阵的前两列。

$$
R_z(\theta)=
\begin{bmatrix}
\cos\theta&-\sin\theta&0\\
\sin\theta&\cos\theta&0\\
0&0&1
\end{bmatrix}
$$

上式为旋转矩阵的 3 × 3 部分。扩展为 4 × 4 时，右下角补 1，其余新增位置补 0。

比如对点 (1, 0, 0) 绕 Z 轴旋转 90°，沿 X 轴平移 3 个单位。

- **TR**　(1, 0, 0) → (0, 1, 0) → (3, 1, 0)
- **RT**　(1, 0, 0) → (4, 0, 0) → (0, 4, 0)

绕指定点 c 旋转，先将 c 移到原点，旋转完成后再移回去，即 T(c) R T(−c)。

### 2.2　视图矩阵（View）

摄像机在世界坐标系下的位置为 C，旋转矩阵 R 的三列分别为摄像机的 X、Y、Z 轴在世界坐标系下的方向。

相机坐标转世界坐标为 $p_{world}=Rp_{view}+C$。对上式求逆，即为 View 变换。式中位置向量均取三维坐标。

$$
\begin{gathered}
p_{view}=R^T(p_{world}-C)\\
V=\begin{bmatrix}R^T&-R^TC\\0^T&1\end{bmatrix}
\end{gathered}
$$

R 为正交矩阵，故 R⁻¹ = Rᵀ。注意 View 矩阵最后一列的前三项为 **−RᵀC**。将摄像机中心 C 代入，结果应为 (0, 0, 0)。

计算 `lookAt(eye, center, up)` 时，`eye` 为摄像机位置，`center` 为观察目标，`up` 为参考的向上方向。

$$
\begin{gathered}
g=\frac{center-eye}{\|center-eye\|}\\
r=\frac{g\times up}{\|g\times up\|}\\
u=r\times g,\quad R=[\,r\ \ u\ \ {-g}\,]
\end{gathered}
$$

g 为观察方向，摄像机朝向自身的 −Z，故 R 的第三列取 −g。实际的上方向 u 由 r 和 g 叉乘得到。`eye` 与 `center` 不能重合，`up` 不能为零向量或与 g 共线。

### 2.3　法线矩阵（Normal Matrix）

当模型存在非等比缩放或切变时，直接用 Model 矩阵左上角的 3 × 3 部分变换法线，可能导致法线与切平面不再垂直。

设 A 为上述 3 × 3 矩阵，t 为切向量，n 为法线，nᵀt = 0。变换后的切向量为 At，法线记为 Bn，则需满足

$$
(Bn)^T(At)=n^TB^TAt=0
$$

当 A 可逆时，取 BᵀA = I，即 **B = (A⁻¹)ᵀ**（[逆转置矩阵](https://pbr-book.org/4ed/Geometry_and_Transformations/Applying_Transformations)）。

$$
n'=\operatorname{normalize}\big((A^{-1})^T n\big)
$$

取 t = (1, 1, 0)，n = (−1, 1, 0)，仅沿 X 轴放大 2 倍。

| 计算方式     | 切向量    | 法线（归一化前） | 点乘 |
| ------------ | --------- | ---------------- | ---- |
| 原始数据     | (1, 1, 0) | (−1, 1, 0)       | 0    |
| 均乘 A       | (2, 1, 0) | (−2, 1, 0)       | −3   |
| 法线乘逆转置 | (2, 1, 0) | (−0.5, 1, 0)     | 0    |

直接乘 A 时，切向量与法线的点乘为 −3。对法线进行归一化只能改变向量长度，仍然无法使点乘为 0。

**注意法线所在的坐标系**

- 在世界坐标系下计算光照，A 取 `mat3(M)`。
- 在视图坐标系下计算光照，A 取 `mat3(V * M)`。
- 两种情况下均不乘投影矩阵 P。

只有旋转和正的等比缩放时，A = sR，逆转置为 R/s。此时 sRn 和 Rn/s 同向，归一化后结果相同。

<graphics-figure diagram="normal"></graphics-figure>

## 3、四元数（Quaternion）

四元数由一个实部和三个虚部分量组成。记 $\mathbf u=(x,y,z)$，实部为 $w$，则

$$
\begin{gathered}
q=w+xi+yj+zk=(w,\mathbf u)\\
i^2=j^2=k^2=ijk=-1\\
ij=k,\quad jk=i,\quad ki=j
\end{gathered}
$$

交换两个不同虚数单位的乘法顺序，结果变号，如 $ji=-k$。

**轴角表示（Axis-Angle）**　绕单位轴 $\mathbf a=(a_x,a_y,a_z)$ 按右手定则旋转 $\theta$，对应的单位四元数为

$$
\begin{gathered}
q=\left(\cos\frac{\theta}{2},\ \mathbf a\sin\frac{\theta}{2}\right)\\
\|q\|^2=w^2+x^2+y^2+z^2=1
\end{gathered}
$$

注意三角函数中取的是**半角**。例如绕 Z 轴旋转 $90^\circ$，实部取 $\cos45^\circ$，虚部的 Z 分量取 $\sin45^\circ$。

### 3.1　向量的旋转

将向量 $\mathbf v$ 写成纯四元数 $p=(0,\mathbf v)$。对于单位四元数，逆等于共轭。

$$
\begin{gathered}
q^{-1}=q^*=(w,-\mathbf u)\\
p'=qpq^{-1}=(0,\mathbf v')
\end{gathered}
$$

**四元数乘法（Hamilton Product）**

$$
\begin{gathered}
(s,\mathbf a)(t,\mathbf b)=(c,\mathbf d)\\
c=st-\mathbf a\cdot\mathbf b\\
\mathbf d=s\mathbf b+t\mathbf a+\mathbf a\times\mathbf b
\end{gathered}
$$

**例**　将 $\mathbf v=(1,0,0)$ 绕 Z 轴旋转 $90^\circ$。令 $s=\sqrt{2}/2$，则 $p=i$，$q=s(1+k)$，$q^{-1}=s(1-k)$。

$$
\begin{aligned}
qp&=s(i+ki)=s(i+j)\\
qpq^{-1}&=s^2(i+j)(1-k)\\
&=\tfrac12(i+j-ik-jk)\\
&=\tfrac12(i+j+j-i)=j
\end{aligned}
$$

取虚部，得到 $\mathbf v'=(0,1,0)$。

**用叉乘计算**　将 $qpq^{-1}$ 展开，利用 $w^2+\|\mathbf u\|^2=1$，可将向量部分写成

$$
\begin{aligned}
\mathbf h&=2(\mathbf u\times\mathbf v)\\
\mathbf v'&=\mathbf v+w\mathbf h+\mathbf u\times\mathbf h
\end{aligned}
$$

仍取上例，$\mathbf u=(0,0,s)$，$w=s$。

$$
\begin{aligned}
\mathbf h&=(0,2s,0)\\
w\mathbf h&=(0,1,0)\\
\mathbf u\times\mathbf h&=(-1,0,0)\\
\mathbf v'&=(1,0,0)+(0,1,0)+(-1,0,0)\\
&=(0,1,0)
\end{aligned}
$$

**注意旋转顺序**　先应用 $q_1$，再应用 $q_2$，对应的组合为 $q_2q_1$。

$$
q_2(q_1p q_1^{-1})q_2^{-1}=(q_2q_1)p(q_2q_1)^{-1}
$$

多次相乘后，浮点误差可能使四元数的模偏离 1，必要时重新归一化。

### 3.2　球面线性插值（Slerp）

对单位四元数 $q_0$、$q_1$ 进行插值，$t\in[0,1]$。

a. $q$ 和 $-q$ 表示同一旋转。若 $q_0\cdot q_1<0$，将 $q_1$ 取反，沿[较短的圆弧插值](https://pbr-book.org/3ed-2018/Geometry_and_Transformations/Animating_Transformations)。<br>
b. 用调整后的 $q_1$ 重新计算点乘，结果限制在 $[0,1]$ 内，避免浮点误差使 `acos` 越界。

$$
\begin{gathered}
\Omega=\arccos(q_0\cdot q_1)\\
q(t)=\frac{\sin((1-t)\Omega)}{\sin\Omega}q_0
+\frac{\sin(t\Omega)}{\sin\Omega}q_1
\end{gathered}
$$

$\Omega$ 为两个单位四元数在四维空间中的夹角，对应的相对旋转角为 $2\Omega$。$t$ 均匀变化时，球面线性插值的角速度大小不变。

点乘接近 1 时，$\sin\Omega$ 接近 0，可先进行线性插值，再归一化。

$$
r=(1-t)q_0+tq_1,\qquad q(t)\approx\frac{r}{\|r\|}
$$

**旋转的几种表示**

| 表示方式   | 组合旋转                                 | 注意事项                                                                               |
| ---------- | ---------------------------------------- | -------------------------------------------------------------------------------------- |
| 欧拉角     | 按指定轴和顺序依次旋转                   | 采用 ZYX 顺序时，中间角为 $\pm90^\circ$，首尾旋转轴共线，出现万向节锁（Gimbal Lock）。 |
| 旋转矩阵   | 先应用 $R_1$ 再应用 $R_2$，得到 $R_2R_1$ | 可直接变换向量。逐元素线性插值一般不能保持正交性。                                     |
| 单位四元数 | 先应用 $q_1$ 再应用 $q_2$，得到 $q_2q_1$ | 4 个分量满足单位长度约束。插值前需考虑两个四元数的符号。                               |

**四元数各分量的顺序**

- [Eigen](https://eigen.tuxfamily.org/dox/classEigen_1_1Quaternion.html) 中，`Quaternionf(w, x, y, z)` 的构造参数为实部在前，`coeffs()` 依次为 (x, y, z, w)。
- GLSL 中 `vec4(position, 1.0)` 表示点的齐次坐标。这里 w = 1，与四元数的实部无关。

## 4、投影变换（Projection）

**参数**

- l、r、b、t 分别为近裁剪面的左、右、下、上边界。
- n、f 分别为近、远裁剪面到摄像机的距离，0 < n < f。对应的视图空间深度为 **z = −n、z = −f**。
- fovy 为垂直视场角（Field of View），aspect 为视口宽高比 W/H。
- 用 d = −z 表示沿观察方向的深度，用 D 表示深度缓冲中的窗口深度。

### 4.1　正交投影（Orthographic Projection）

将长方体的中心平移到原点，再分别沿三个坐标轴缩放。x、y、z 对应的 NDC 范围均为 [−1, 1]。

$$
P_{ortho}=
\begin{bmatrix}
\frac{2}{r-l}&0&0&-\frac{r+l}{r-l}\\
0&\frac{2}{t-b}&0&-\frac{t+b}{t-b}\\
0&0&-\frac{2}{f-n}&-\frac{f+n}{f-n}\\
0&0&0&1
\end{bmatrix}
$$

最后一行为 (0, 0, 0, 1)。对于 w = 1 的点，变换后 w 仍为 1。物体只沿 Z 轴移动且未被裁剪时，投影大小不变。

### 4.2　透视投影（Perspective Projection）

用近、远裁剪面截取视锥体（Frustum）。对称透视投影时，l = −r，b = −t。点 (x, y, −d) 投影到近裁剪面上，根据相似三角形可得

$$
\begin{gathered}
x_n=\frac{nx}{d},\quad y_n=\frac{ny}{d}\\
t=n\tan\frac{\mathrm{fovy}}2,\quad r=t\cdot\mathrm{aspect}
\end{gathered}
$$

$x_{ndc}=x_n/r$，$y_{ndc}=y_n/t$。令 k = 1/tan(fovy/2)，则

$$
x_{ndc}=\frac{kx}{d\cdot\mathrm{aspect}},\qquad
y_{ndc}=\frac{ky}{d}
$$

这里 x、y 均需除以 d。投影矩阵的最后一行取 (0, 0, −1, 0)，则变换后的 **w = −z = d**。

$$
P_{persp}=
\begin{bmatrix}
\frac{k}{\mathrm{aspect}}&0&0&0\\
0&k&0&0\\
0&0&-\frac{f+n}{f-n}&-\frac{2fn}{f-n}\\
0&0&-1&0
\end{bmatrix}
$$

**第三行的计算**　设裁剪坐标的 z 分量为 Az + B。近平面、远平面经过透视除法后，深度分别为 −1 和 1。

$$
\frac{-An+B}{n}=-1,\qquad \frac{-Af+B}{f}=1
$$

解得 A = −(f + n)/(f − n)，B = −2fn/(f − n)。

注意有些资料中 n、f 直接取近远平面的 z 坐标，也有将 NDC 深度范围取为 [0, 1] 的情况。比较矩阵时需要统一摄像机朝向、n 和 f 的定义及深度范围。

### 4.3　裁剪、透视除法和视口变换

a. **裁剪坐标（Clip Space）**　顶点着色器中 `gl_Position = P * V * M * vec4(position, 1.0)`。裁剪范围为 $-w_c\le x_c,y_c,z_c\le w_c$。三角形跨过近裁剪面时，计算边与平面的交点，保留视锥内的部分。<br>
b. **标准化设备坐标（NDC）**　裁剪后进行透视除法，$(x_c,y_c,z_c)/w_c$，得到的三个分量均在 [−1, 1] 内。<br>
c. **[视口变换（Viewport）](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_model_view_projection)**　左下角为 (x₀, y₀)，宽高为 W、H，深度范围取 [0, 1]。

$$
\begin{gathered}
x_{win}=x_0+\frac{x_{ndc}+1}{2}W\\
y_{win}=y_0+\frac{y_{ndc}+1}{2}H\\
D=\frac{z_{ndc}+1}{2}
\end{gathered}
$$

视口原点为 (0, 0)，宽 800，x = 800 为右边界，最后一列像素的编号为 799，中心位置为 799.5。

以该视口为例，图像原点从左下角改为左上角时，连续坐标为 H − y，像素行号为 H − 1 − j。

### 4.4　正交投影、透视投影的计算

取视图坐标 (1, 0, −d)，视口为 800 × 800，原点为 (0, 0)，n = 1，f = 9。透视投影取 fovy = 90°。正交投影取 l = b = −2，r = t = 2。

| d   | 透视 NDC 的 x | 透视窗口 x | 透视 D  | 正交窗口 x | 正交 D |
| --- | ------------- | ---------- | ------- | ---------- | ------ |
| 1   | 1             | 800        | 0       | 600        | 0      |
| 2   | 0.5           | 600        | 0.5625  | 600        | 0.125  |
| 4   | 0.25          | 500        | 0.84375 | 600        | 0.375  |
| 9   | 1/9           | 444.44     | 1       | 600        | 1      |

d 从 2 增大至 4，透视投影下的窗口 x 由 600 变为 500。相对于视口中心，距离由 200 减小到 100。正交投影的窗口 x 仍为 600。

**注意**　固定视图坐标的 x、y 后，对称透视投影下的 NDC 横、纵坐标与 1/d 成正比。窗口深度 D 由 0.5625 增大至 0.84375。

取 d = 2，裁剪坐标为 (1, 0, 0.25, 2)，前三个分量同除以 2 得 NDC (0.5, 0, 0.125)，对应窗口坐标为 (600, 400, 0.5625)。

<graphics-figure diagram="projection"></graphics-figure>

## 5、光栅化（Rasterization）

三个不共线的点唯一确定一个平面。三角形一定是凸多边形，判断点的内外关系只需比较三个有向边的符号。

**采样点与像素的区别**　像素 $(i,j)$ 占据一块区域，单点采样通常取像素中心。

$$
P_{ij}=\left(i+\tfrac12,\ j+\tfrac12\right)
$$

光栅化时，先判断三角形是否覆盖该采样点，再计算深度和插值属性。三角形只覆盖像素的一角、未覆盖中心时，中心采样会漏掉这部分。MSAA 在一个像素内取多个位置进行覆盖测试。

### 5.1　顶点数据

将矩形的四个顶点沿边依次编号为 0、1、2、3。用两个三角形绘制，对应的索引为 `0, 1, 2, 0, 2, 3`。

- **VBO**　存储顶点的位置、法线、UV 等属性数据。
- **EBO**　存储顶点索引。
- **[VAO](https://learnopengl.com/Getting-started/Hello-Triangle)**　记录顶点属性的读取方式，包含格式、步长、偏移量、关联的顶点缓冲以及 EBO 的绑定等。

一个顶点依次紧密存放 `position.xyz`、`normal.xyz` 和 `uv.xy`。各分量均为 32 位 float。顶点步长为 (3 + 3 + 2) × 4 = 32 字节，UV 的偏移量为 (3 + 3) × 4 = 24 字节。

**注意**　一个索引对应一组完整的顶点属性。立方体共有 8 个角点，同一角点在相邻面上的法线不同。每个面单独保存 4 个顶点，则需要 6 × 4 = **24 组顶点数据**，6 × 2 × 3 = **36 个索引**。

### 5.2　三角形内部判断

**[背面剔除（Face Culling）](https://learnopengl.com/Advanced-OpenGL/Face-culling)**　若窗口坐标下逆时针为正面，开启背面剔除后，顺时针三角形会被剔除。两个正面三角形之间的遮挡还需要进行深度测试。

设 A(1, 1)、B(7, 1)、C(1, 7)，Y 轴向上，三个顶点的顺序为逆时针。

先计算三角形的轴对齐包围盒（AABB），只遍历包围盒与视口相交范围内的像素。

以有向边 AB 为例，计算 AB 和 AP 叉乘的 Z 分量，即[边函数（Edge Function）](https://www.scratchapixel.com/lessons/3d-basic-rendering/rasterization-practical-implementation/rasterization-stage.html)。

$$
E_{AB}(P)=(B_x-A_x)(P_y-A_y)-(B_y-A_y)(P_x-A_x)
$$

a. E > 0，P 在有向边 AB 左侧。E < 0，P 在右侧。<br>
b. 对于上述逆时针三角形，三个边函数均大于 0，P 在三角形内部。<br>
c. E = 0，P 在该边所在的直线上。对于两个三角形的公共边，边界上的采样点只计算一次，如采用左上规则。

取像素 (2, 2)，P = (2.5, 2.5)。

$$
\begin{aligned}
E_{AB}(P)&=6\times1.5-0=9\\
E_{BC}(P)&=(-6)\times1.5-6\times(-4.5)=18\\
E_{CA}(P)&=0-(-6)\times1.5=9
\end{aligned}
$$

三个值均大于 0，故 P 在三角形内部。

若取像素 (3, 4)，中心为 (3.5, 4.5)，满足 x + y = 8。此时 $E_{BC}=0$，点落在 BC 边上。

**增量计算**　已知 $E_{AB}(x,y)$，向右移动一个像素时增加 $A_y-B_y$，向上移动一个像素时增加 $B_x-A_x$。同一条边的这两个增量为常数。

### 5.3　重心坐标（Barycentric Coordinates）

边函数的绝对值等于对应三角形面积的 2 倍。对于三角形内部的点 P，A、B、C 的权重分别为 △PBC、△PCA、△PAB 与 △ABC 的面积比。

$$
\begin{gathered}
S=E_{AB}(C),\quad\lambda_A=\frac{E_{BC}(P)}{S}\\
\lambda_B=\frac{E_{CA}(P)}{S},\quad\lambda_C=\frac{E_{AB}(P)}{S}
\end{gathered}
$$

上例 S = 36，故 A、B、C 对应的权重为 (18, 9, 9)/36 = **(1/2, 1/4, 1/4)**。$\lambda_A+\lambda_B+\lambda_C=1$，代入 $\lambda_A A+\lambda_B B+\lambda_C C$ 得 P(2.5, 2.5)。

注意 A 的权重用其**对边 BC** 计算。S = 0 时三点共线或重合，需跳过该三角形。

### 5.4　透视校正插值（Perspective-Correct Interpolation）

仍取 P(2.5, 2.5)。假设 A、B、C 的纹理坐标分别为 (0, 0)、(1, 0)、(0, 1)，对应裁剪坐标的 w 为 1、2、4。

若直接按屏幕空间的权重 λ 计算，则 u = 1/4，v = 1/4。这里三个顶点的 w 不同，投影前后的重心坐标也不同。

设投影前的重心坐标为 β，先对裁剪坐标插值，再进行透视除法。以 x 分量为例

$$
\begin{aligned}
x_{ndc}&=\frac{\sum_i\beta_i x_{clip,i}}{\sum_j\beta_j w_j}\\
&=\sum_i\frac{\beta_i w_i}{\sum_j\beta_j w_j}\,x_{ndc,i}
\end{aligned}
$$

上式中 $x_{ndc,i}$ 前的系数为屏幕空间的权重 $\lambda_i$。故 $\lambda_i$ 与 $\beta_i w_i$ 成正比。对于顶点属性 a，[透视校正插值](https://www.scratchapixel.com/lessons/3d-basic-rendering/rasterization-practical-implementation/perspective-correct-interpolation-vertex-attributes.html)的计算为

$$
\begin{gathered}
\beta_i=\frac{\lambda_i/w_i}{\sum_j\lambda_j/w_j}\\
a(P)=\frac{\sum_i\lambda_i\,a_i/w_i}{\sum_i\lambda_i/w_i}
\end{gathered}
$$

将 A、B、C 的数据代入。

| 顶点 | 屏幕空间 λ | w   | λ/w  | 归一化后 β |
| ---- | ---------- | --- | ---- | ---------- |
| A    | 1/2        | 1   | 8/16 | 8/11       |
| B    | 1/4        | 2   | 2/16 | 2/11       |
| C    | 1/4        | 4   | 1/16 | 1/11       |

三个 λ/w 相加为 11/16。只有 B 的 u 为 1，只有 C 的 v 为 1，故插值后的 **UV = (2/11, 1/11)**。

三个顶点的 w 相等时，β 和 λ 相同。GLSL 中浮点属性默认使用 `smooth` 插值，已进行了透视校正。顶点着色器中直接传入 UV，避免重复除以 w。插值后的法线长度可能不为 1，计算光照时需重新归一化。

## 6、深度测试（Z-Buffer）

[深度缓冲](https://learnopengl.com/Advanced-OpenGL/Depth-testing)保存各采样点的深度值。设当前片元的窗口深度为 $D$，缓冲中原有的深度值为 $D_{\mathrm{old}}$。开启深度测试和深度写入，比较函数设为 `GL_LESS`。

- $D<D_{\mathrm{old}}$，深度测试通过。若其他测试也通过，则写入 $D$。
- $D\ge D_{\mathrm{old}}$，深度测试失败，原来的深度值和颜色保持不变。

以两个不透明三角形覆盖同一个采样点为例。深度缓冲初始值为 1.0。

| 绘制顺序 | 第一次深度测试      | 第二次深度测试      | 最终深度 |
| -------- | ------------------- | ------------------- | -------- |
| 先远后近 | 0.7 < 1.0，写入 0.7 | 0.3 < 0.7，写入 0.3 | 0.3      |
| 先近后远 | 0.3 < 1.0，写入 0.3 | 0.7 > 0.3，丢弃     | 0.3      |

**深度图的显示**　将窗口深度 $D\in[0,1]$ 直接映射为灰度 $(D,D,D)$，按本文的投影约定，近处较暗，远处较亮。透视投影下，深度图中相同的灰度差对应的实际距离差不一定相同。

**深度测试和深度写入**

- `glEnable(GL_DEPTH_TEST)` 开启深度测试。
- `glDepthMask(GL_FALSE)` 关闭深度写入，仍可用已有深度值进行比较。如果直接关闭深度测试，OpenGL 在绘制图元时也不更新深度缓冲。
- 满足条件时，GPU 可以在执行片元着色器前进行深度测试（Early-Z），减少被遮挡片元的着色计算。

### 6.1　窗口深度与相机深度

取视图坐标 z = −d，窗口深度 $D=(z_{ndc}+1)/2$。分别代入正交、透视投影矩阵的第三行和第四行。

$$
\begin{gathered}
D_{ortho}=\frac{d-n}{f-n}\\
D_{persp}=\frac{f}{f-n}\left(1-\frac{n}{d}\right)
\end{gathered}
$$

透视投影下 D 与 1/d 呈线性关系。由深度缓冲恢复 d 的计算为

$$
d=\frac{nf}{f-D(f-n)}
$$

如 n = 1，f = 9，读取到 D = 0.84375，则 d = 9 / (9 − 0.84375 × 8) = **4**。同一组参数下，若 D = 0.5，反算得到的 d 在透视投影下为 1.8，在正交投影下为 5。

### 6.2　深度值的插值

将 5.4 节中的 x 换成 z，得到 $z_{ndc}=\sum_i\lambda_i (z_{clip,i}/w_i)$。再将 NDC 的深度映射到 [0, 1]。

$$
\begin{aligned}
D(P)&=\frac{\sum_i\lambda_i z_{ndc,i}+1}{2}\\
&=\sum_i\lambda_i\frac{z_{ndc,i}+1}{2}\\
&=\sum_i\lambda_i D_i
\end{aligned}
$$

这里用到 $\sum_i\lambda_i=1$。**窗口深度直接用屏幕空间的 λ 插值**，各顶点的 D 已经包含透视除法。

仍取像素 (2, 2)，n = 1，f = 9，A、B、C 的 d 分别为 1、2、4，对应的 D 为 0、0.5625、0.84375。

$$
\begin{gathered}
D(P)=\tfrac12 D_A+\tfrac14 D_B+\tfrac14 D_C\\
=\tfrac14(0.5625+0.84375)=0.3515625
\end{gathered}
$$

将 D(P) 代入 6.1 节的公式，得到 d = 16/11。

也可以由 5.4 节的表格计算。这里 w = d，故 $1/d=\sum_i\lambda_i/w_i=11/16$，结果相同。两种插值分别对应 [OpenGL ES 3.0 中的式 (3.7)、(3.8)](https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf#page=119)。

<graphics-figure diagram="triangle"></graphics-figure>

### 6.3　深度冲突（Z-fighting）

两个面距离很近时，深度值经过量化可能落在同一个区间，绘制时出现交错、闪烁的现象。

透视投影对 d 求导得 $D^\prime(d)=fn/[(f-n)d^2]$。假设深度缓冲的量化间隔 ΔD 固定，则对应的场景深度间隔近似为

$$
\Delta d\approx\frac{(f-n)d^2}{fn}\Delta D
$$

同样的 ΔD，d 增大到原来的 2 倍，Δd 约为原来的 4 倍。在满足显示范围的情况下，适当增大近平面距离 n 可提高深度精度。

### 6.4　透明混合（Blending）

先绘制不透明物体，再绘制半透明物体。常用的处理方式为保留深度测试、关闭深度写入，将半透明面片从远到近绘制。

对于未预乘 Alpha 的源颜色，常用的 [RGB 混合方式](https://learnopengl.com/Advanced-OpenGL/Blending)为

$$
C_{out}=\alpha_s C_{src}+(1-\alpha_s)C_{dst}
$$

黑色背景上，红色面片在后，蓝色面片在前，α 均为 0.5。在线性空间中先绘制红色再绘制蓝色，结果为 (0.25, 0, 0.5)。调换顺序则为 (0.5, 0, 0.25)。

若面片相交，或存在循环遮挡关系，只按物体中心的深度排序无法保证所有像素的遮挡顺序都正确。

## 7、采样、抗锯齿及纹理映射

### 7.1　采样与走样（Aliasing）

像素（Pixel）与片元（Fragment）需要区分。不同三角形覆盖同一个像素时，可生成多个片元。一个片元也可能覆盖像素内的多个采样点。

**空间采样和时间采样**

- 空间上，像素间隔固定。细线、三角形边界和远处密集的纹理容易出现锯齿或摩尔纹。
- 时间上，帧间隔固定。比如相邻两帧的车轮辐条位置很接近，可能观察到车轮静止或倒转。

对带限信号作均匀采样，当采样频率大于最高频率的 2 倍时，各周期的频谱副本不会重叠。缩小图像时，通常[先低通滤波，再降采样](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory)。已混叠的高频分量不能靠事后模糊准确还原。

### 7.2　抗锯齿（Anti-Aliasing）

只判断像素中心是否在三角形内部，采样结果只有 0 和 1。若一个像素内取 4 个等权采样点，其中 3 个落在白色三角形内，1 个落在黑色背景上，则线性颜色的平均值为 (1 + 1 + 1 + 0) / 4 = 0.75。

| 方法                                                                                  | 采样方式                                             | 特点                                                 |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------- |
| SSAA（超采样）                                                                        | 提高分辨率后降采样                                   | 各子采样点分别着色                                   |
| [MSAA（多重采样）](https://learnopengl.com/Advanced-OpenGL/Anti-Aliasing)             | 每个像素内计算多个覆盖、深度样本                     | 同一图元在像素内的多个样本通常共用一次着色结果       |
| [TAA（时间抗锯齿）](https://research.nvidia.com/labs/rtr/publication/yang2020survey/) | 不同帧偏移采样位置，将历史帧重投影到当前帧并进行累积 | 新露出的表面可能缺少有效历史信息，错误复用会产生拖影 |

MSAA 主要处理几何边缘的走样。比如一个三角形内部的棋盘格纹理，缩小后仍可能出现摩尔纹。

### 7.3　纹理采样和双线性插值

**纹理映射**　先给三角形的三个顶点指定纹理坐标。光栅化时，利用 [5.4 节的透视校正权重](#54透视校正插值perspective-correct-interpolation)计算采样位置的 UV。

$$
(u,v)=\sum_{i\in\{A,B,C\}}\beta_i(u_i,v_i)
$$

纹理大小为 $W\times H$，左下角纹素的索引为 $(0,0)$。第 $(i,j)$ 个纹素（Texel）中心对应的归一化坐标为

$$
(u_{ij},v_{ij})=\left(\frac{i+0.5}{W},\frac{j+0.5}{H}\right)
$$

反过来，将 UV 换算到以纹素中心为整数位置的坐标系中。

$$
x=uW-\tfrac12,\qquad y=vH-\tfrac12
$$

最近邻采样（Nearest）取距离采样位置最近的一个纹素。双线性插值（Bilinear）按距离对相邻纹素加权。

取 x、y 的小数部分为 s、t，整数索引为 `floor(x)`、`floor(y)`。对相邻的 4 个纹素，先沿 X 方向插值两次，再沿 Y 方向插值一次。

$$
\begin{gathered}
c_0=(1-s)c_{00}+s c_{10}\\
c_1=(1-s)c_{01}+s c_{11}
\end{gathered}
$$

$$
c=(1-t)c_0+t c_1
$$

例如 $c_{00},c_{10},c_{01},c_{11}$ 分别为 0、40、80、120，s = 0.25，t = 0.5。

a. 水平方向　0 × 0.75 + 40 × 0.25 = 10，80 × 0.75 + 120 × 0.25 = 90。<br>
b. 竖直方向　10 × 0.5 + 90 × 0.5 = **50**。

靠近边界时，相邻纹素的选取还与 `REPEAT`、`CLAMP_TO_EDGE` 等设置有关。

### 7.4　Mipmap 和各向异性过滤

纹理放大时，一个纹素对应多个像素。纹理缩小时，一个像素可能覆盖多个纹素，只对原图上相邻的 4 个纹素进行插值会漏掉部分信息。

**Mipmap**　对原图逐层低通滤波、降采样。比如 1024 × 1024 的纹理，第 0 层为原图，第 1 层为 512 × 512，直到第 10 层为 1 × 1，共 11 层。各层纹素数之和约为原图的 1 + 1/4 + 1/16 + … ≈ 4/3 倍。

**层级的计算（LOD）**　将 UV 换算成第 0 层的纹素坐标。分别计算沿屏幕 X、Y 方向移动一个像素，纹素坐标变化的长度，取较大值 ρ。

$$
\begin{gathered}
\mathbf t=(Wu,Hv)\\
\rho=\max\left(\left\|\frac{\partial\mathbf t}{\partial x}\right\|,\left\|\frac{\partial\mathbf t}{\partial y}\right\|\right)\\
L=\log_2\rho\quad(\rho>0)
\end{gathered}
$$

- ρ = 8 时，L = 3，对应 128 × 128 这一层。ρ ≤ 1 时使用原图，不再向下选取更小的纹理。
- **三线性过滤**　如 L = 2.25，分别在第 2、3 层做双线性插值，再按 0.75 和 0.25 加权。
- **[各向异性过滤](https://pbr-book.org/4ed/Textures_and_Materials/Image_Texture)**　斜视地面时，一个像素覆盖的纹理区域可能呈狭长形。仅根据长轴选层级，短轴方向也会变模糊。可沿长轴多次采样，保留短轴方向的细节。

## 8、光照和着色（Shading）

### 8.1　Blinn-Phong 模型

[Blinn-Phong 光照模型](https://learnopengl.com/Advanced-Lighting/Advanced-Lighting)将环境光（Ambient）、漫反射（Diffuse）和高光（Specular）三项按颜色通道相加。

$$
L=L_a+L_d+L_s
$$

设 $P$ 为着色点，$P_L$ 为点光源位置，$C$ 为摄像机位置，$\mathbf n$ 为单位法线。$\mathbf l$ 由着色点指向光源，$\mathbf v$ 由着色点指向摄像机，$\mathbf h$ 为半程向量。各向量均在同一坐标系下计算。

$$
\begin{gathered}
r=\|P_L-P\|,\quad \mathbf l=\frac{P_L-P}{r}\\
\mathbf v=\frac{C-P}{\|C-P\|}\\
\mathbf h=\frac{\mathbf l+\mathbf v}{\|\mathbf l+\mathbf v\|}
\end{gathered}
$$

设环境光强度为 $I_a$，点光源强度为 $I$，$k_a$、$k_d$、$k_s$ 为材质系数。对于朝向光源的表面（$\mathbf n\cdot\mathbf l>0$），采用以下经验公式。

$$
\begin{aligned}
L_a&=k_a I_a\\
L_d&=k_d\frac{I}{r^2}\max(0,\mathbf n\cdot\mathbf l)\\
L_s&=k_s\frac{I}{r^2}\max(0,\mathbf n\cdot\mathbf h)^p
\end{aligned}
$$

a. **环境光**　用常量近似间接光照。<br>
b. **漫反射**　$\mathbf l$ 与 $\mathbf n$ 的夹角为 $60^\circ$ 时，$\mathbf n\cdot\mathbf l=0.5$。其他条件相同，漫反射项为垂直入射时的 $1/2$。<br>
c. **高光**　Phong 反射模型计算反射方向与观察方向的点乘，Blinn-Phong 计算法线与半程向量的点乘。指数 $p$ 越大，高光越集中。

**注意**

- 单面材质 $\mathbf n\cdot\mathbf l\le 0$ 时，漫反射和高光项均取 0。$\mathbf l$ 与 $\mathbf v$ 方向相反时，$\mathbf l+\mathbf v$ 为零向量，无法归一化。
- 点光源距离增大到原来的 2 倍，$I/r^2$ 变为原来的 $1/4$。平行光不计算这一项距离衰减。

### 8.2　着色频率（Shading Frequency）

- **Flat Shading**　使用面法线，同一三角形采用统一的着色结果。
- **Gouraud Shading**　在顶点处计算光照，插值颜色。
- **Phong Shading**　先插值位置、法线等属性，再对法线归一化，在片元处计算光照。

比如高光集中在三角形内部，三个顶点的高光项均接近 0。顶点颜色插值会漏掉该处高光。逐片元计算时，结果取决于片元处的法线和观察方向。

注意 **Phong Shading** 和 **Phong 反射模型** 的区别。前者指插值法线后逐片元着色，后者是光照计算公式。逐片元着色时也可以采用 Blinn-Phong。

### 8.3　凹凸贴图、法线贴图和置换贴图

| 类型                                                                 | 纹理中保存的内容 | 作用                                     |
| -------------------------------------------------------------------- | ---------------- | ---------------------------------------- |
| [Bump Map](https://www.pbr-book.org/3ed-2018/Materials/Bump_Mapping) | 高度             | 根据相邻位置的高度差计算法线扰动         |
| Normal Map                                                           | 法线方向         | 解码后直接参与着色                       |
| Displacement Map                                                     | 位移量           | 改变表面几何位置，可以改变轮廓及遮挡关系 |

常用的切线空间[法线贴图](https://learnopengl.com/Advanced-Lighting/Normal-Mapping)将法线各分量由 [−1, 1] 映射到 [0, 1] 存储。设 T、B、N 分别为世界坐标系下的单位切线、副切线和法线，构成正交基。读取 RGB 三个分量后，先解码，再乘 TBN 矩阵。

$$
n_{world}=\operatorname{normalize}\left([\,T\ B\ N\,](2c_{tex}-1)\right)
$$

比如纹理值 (0.5, 0.5, 1)，解码得到 (0, 0, 1)，乘 TBN 后即为 N。大多数位置的切线空间法线接近 +Z，编码后 B 分量较大，所以这类法线贴图通常偏蓝紫色。

颜色贴图若使用 [sRGB 编码](https://learnopengl.com/Advanced-Lighting/Gamma-Correction)，需先解码到线性空间再计算光照，输出显示时再编码。法线、粗糙度、深度等数据贴图按数值读取，不做 sRGB 解码。注意避免硬件和着色器重复转换。

### 8.4　渲染方程（Rendering Equation）

a. **辐照度（Irradiance）**　单位面积接收到的辐射通量，单位 W/m²。<br>
b. **辐亮度（Radiance）**　沿给定方向，每单位投影面积、单位立体角的辐射通量，单位 W/(m²·sr)。<br>
c. **双向反射分布函数（BRDF）**　某一入射方向产生的微分反射辐亮度与对应微分辐照度之比，单位 sr⁻¹。

$$
f_r(p,\omega_i,\omega_o)=\frac{\mathrm{d}L_r(p,\omega_o)}{\mathrm{d}E_i(p,\omega_i)}
$$

只考虑自发光和表面反射时，[渲染方程](https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/The_Light_Transport_Equation)可写成

$$
\begin{gathered}
L_o(p,\omega_o)=L_e(p,\omega_o)+L_r(p,\omega_o)\\
L_r=\int_{\Omega^+} f_r L_i \max(0,n\cdot\omega_i)\,d\omega_i
\end{gathered}
$$

其中 Lₑ 为自发光项，Lᵣ 为反射项。$\omega_i$ 从着色点指向入射光来源，$\omega_o$ 指向观察方向。积分范围为法线方向一侧的半球。$L_i(p,\omega_i)$ 包括光源直接照射和其他表面的反射。

以反射率为 ρ 的 [Lambert 漫反射](https://pbr-book.org/4ed/Reflection_Models/Diffuse_Reflection)为例，$f_r=\rho/\pi$。若各方向的入射辐亮度均为常数 L，则

$$
\begin{aligned}
L_r&=\frac{\rho L}{\pi}\int_0^{2\pi}\int_0^{\pi/2}
\cos\theta\sin\theta\,\mathrm{d}\theta\,\mathrm{d}\phi\\
&=\frac{\rho L}{\pi}\times\pi=\rho L
\end{aligned}
$$

这里 cos θ 为入射方向与法线的点乘，sin θ 来自立体角微元 dω = sin θ dθ dφ。

### 8.5　材质及微表面模型

BRDF 表示反射部分，BTDF 表示透射部分。BSDF 统一描述反射和透射。对于被动表面，给定入射方向，反射和透射的总能量不能超过入射能量。

常用的[微表面模型](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory)将镜面反射项写成

$$
f_s(l,v)=\frac{D(h)\,F(l,h)\,G(l,v)}
{4(n\cdot l)(n\cdot v)}
$$

这里 l、v 均指向表面外侧，且 n · l、n · v 大于 0，h 为 8.1 节的半程向量。

- **D**　微表面法线分布。粗糙度增大时，法线分布通常更分散，高光范围增大。
- **F**　菲涅耳（Fresnel）反射率，取决于介质和入射方向与微表面法线的夹角。
- **G**　微表面之间对入射、出射方向的遮挡。

## 9、阴影与可见性（Visibility）

### 9.1　Shadow Mapping

同一个点在摄像机下可见，在光源下可能被遮挡。[Shadow Mapping](https://learnopengl.com/Advanced-Lighting/Shadows/Shadow-Mapping) 分两次绘制。

**Pass 1（Light Pass）**　从光源视角绘制场景，保存各采样点处最近表面的深度，得到 Shadow Map。

**Pass 2（Camera Pass）**　从摄像机视角绘制场景。将当前着色点的世界坐标转换到光源的裁剪空间，进行透视除法，再由 [−1, 1] 映射到 [0, 1]。

$$
\begin{gathered}
q=P_{light}V_{light}p_{world}\\
(u,v,D_r)=\frac{1}{2}\left(\frac{q_{xyz}}{q_w}+\mathbf{1}\right)
\end{gathered}
$$

(u, v) 为查询 Shadow Map 的纹理坐标。$D_s$ 为读出的深度，$D_r$ 为当前点在光源视角下的深度。对光源视锥内的点，按下式计算可见性（Visibility）。

$$
V=\begin{cases}
1,&D_r\le D_s+\mathrm{bias}\\
0,&D_r>D_s+\mathrm{bias}
\end{cases}
$$

**注意**　比较的两个深度均在光源视角下计算。`gl_FragCoord.z` 在第二次绘制时为摄像机视角下的窗口深度，不能直接与 Shadow Map 比较。若使用常量环境光，单个光源对应的光照结果为 `ambient + V * (diffuse + specular)`。

### 9.2　深度偏移和采样范围

以正交投影为例，光源覆盖的场景宽度为 16，近、远裁剪面为 1 和 21，Shadow Map 分辨率为 1024 × 1024。

- **bias**　沿光源观察方向的深度偏移。bias = 0.001，对应 0.001 × (21 − 1) = 0.02 个场景单位。偏小容易产生自遮挡条纹（Shadow Acne），偏大容易使阴影与物体分离（Peter Panning）。
- **采样半径**　沿成像平面的偏移。一个纹素对应的宽度为 16/1024 = 1/64。半径取 4 个纹素，UV 的偏移量为 4/1024，对应 1/16 个场景单位。

光源投影范围固定，分辨率提高至 2048 × 2048，保持相同采样范围需要将半径改为 8 个纹素。若采用透视投影，固定的深度偏移量对应的场景距离还与接收点的深度有关。

### 9.3　PCF（Percentage-Closer Filtering）

硬阴影只比较一次深度，结果取 0 或 1。[PCF](https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing) 在采样点附近进行多次深度比较，**对比较结果进行过滤**。

以 3 × 3 邻域等权采样为例。1 表示光源可见，0 表示被遮挡。

$$
\begin{bmatrix}
1&0&1\\
1&0&1\\
1&1&0
\end{bmatrix}
\qquad
V=\frac{6}{9}\approx0.667
$$

假设上面 6 个可见位置的深度为 0.8，其他 3 个位置为 0.2，当前点深度为 0.5，bias = 0。若先对深度取平均，结果为 0.6，再进行比较只能得到 V = 1。

固定半径的 PCF 可以减轻阴影边缘的锯齿，采样范围不会随遮挡物与接收面间距改变。

### 9.4　PCSS（Percentage-Closer Soft Shadows）

a. **Blocker Search**　在搜索范围内找出位于接收点前方的遮挡样本，计算遮挡物的平均线性深度 $d_b$。没有遮挡样本时 V = 1。<br>
b. **Penumbra Estimation**　估计半影宽度。<br>
c. **PCF**　将半影宽度换算为阴影贴图上的采样半径，再进行过滤。

按 [PCSS](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf) 中的平行平面近似，设面光源宽度为 $w_L$，接收面到光源的距离为 $d_r$，则

$$
w_{penumbra}\approx w_L\frac{d_r-d_b}{d_b}
$$

接收面越靠近遮挡物，$d_r-d_b$ 越小，接触位置的阴影越清晰。注意半影公式中的两个距离均为光源空间下的线性距离。透视投影时应先将各遮挡样本的深度线性化，再求平均值。

## 10、光线求交与路径追踪

- 光栅化　由三角形确定覆盖的采样点。
- [光线投射（Ray Casting）](https://pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models)　由像素内的采样位置确定观察射线，求有效范围内最近的交点。

针孔相机的观察射线均从相机中心出发，方向不同。正交投影下射线方向相同，起点随采样位置变化。

### 10.1　射线与三角形

射线方程为 $P(t)=O+t\mathbf d$，t ≥ 0。O 为起点，**d** 为方向向量。O 到 P(t) 的距离为 $t\lVert\mathbf d\rVert$，方向归一化后才等于 t。

对于非退化三角形 ABC，取 N = (B − A) × (C − A)。先求射线与三角形所在平面的交点。

$$
N\cdot(O+t\mathbf d-A)=0,\qquad
t=\frac{N\cdot(A-O)}{N\cdot\mathbf d}
$$

- N · **d** = 0，射线与平面平行或共面。浮点计算时要考虑误差。
- t 超出射线的有效范围，舍弃交点。
- 将交点写成 $A+u(B-A)+v(C-A)$。满足 u ≥ 0、v ≥ 0、u + v ≤ 1 时，交点在三角形内部或边上，对应的重心坐标为 (1 − u − v, u, v)。

如 O = (0, 0, 0)，**d** = (0, 0, −1)，先与平面 z = −4 求交，得 t = 4。交点 (0, 0, −4) 是否在[三角形](https://pbr-book.org/4ed/Shapes/Triangle_Meshes)内，还需根据顶点位置计算。

### 10.2　AABB 和 BVH

**射线与包围盒求交**　以 X 轴为例，分别求射线与 $x=x_{min}$ 和 $x=x_{max}$ 两个平面的交点参数（dₓ ≠ 0）。

$$
t_1=\frac{x_{min}-O_x}{d_x},\qquad
t_2=\frac{x_{max}-O_x}{d_x}
$$

取其中较小值作为进入参数，较大值作为离开参数。Y、Z 方向同理。三个区间与射线有效区间取交集，交集非空则命中包围盒。若某个方向分量为 0，直接判断起点是否位于该方向的两个平面之间。

**[BVH（Bounding Volume Hierarchy）](https://pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies)**　将图元分组，每个节点的包围盒包含其子节点的图元。射线未命中该包围盒时，可直接跳过对应子树。

- 求最近交点时，每找到一个更近的交点，就将射线的 t 上限更新为该交点的参数。
- 判断点光源是否被不透明物体遮挡时，只考虑着色点到光源之间的线段，命中任意遮挡物即可结束。

### 10.3　反射与折射

设 i 为指向表面的单位入射方向，n 为单位法线。反射时切向分量不变，法向分量反向。

$$
r=i-2(i\cdot n)n
$$

这里 i 的方向与 8.1 节中 l 的方向相反。若使用着色点指向光源的 l，则反射方向为 $2(n\cdot l)n-l$。

[折射定律（Snell's Law）](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission)　设两种介质的折射率分别为 η₁、η₂，入射角 θᵢ 和折射角 θₜ 均取与界面法线的夹角。

$$
\eta_1\sin\theta_i=\eta_2\sin\theta_t
$$

由高折射率介质进入低折射率介质，且 $\sin\theta_i>\eta_2/\eta_1$ 时，发生全反射。仅满足 η₁ > η₂ 还不够。

### 10.4　路径追踪（Path Tracing）

对第 8 节的渲染方程，在半球内按概率密度 p(ω) 采样 N 个方向。[蒙特卡洛积分](https://www.pbr-book.org/4ed/Monte_Carlo_Integration/Monte_Carlo_Basics)估计的反射项为

$$
\widehat L_r=\frac1N\sum_{i=1}^N
\frac{f_r(p,\omega_i,\omega_o)L_i(p,\omega_i)\max(0,n\cdot\omega_i)}
{p(\omega_i)}
$$

- **均匀半球采样**　按立体角均匀采样，$p(\omega)=1/(2\pi)$。若直接对极角 θ 均匀采样，靠近法线方向的采样点会更密集。
- **[余弦加权采样](https://pbr-book.org/4ed/Sampling_Algorithms/Sampling_Multidimensional_Functions)**　$p(\omega)=\cos\theta/\pi$。Lambert 漫反射中 $f_r=\rho/\pi$，代入后单个样本的贡献为 $\rho L_i$。

采样概率大于 0 的区域需要覆盖所有对积分有贡献的方向。沿采样方向继续求交，累积后续反射的贡献。

[路径追踪](https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/A_Better_Path_Tracer)中，独立同分布采样且方差有限时，均值的标准差与 1/√N 成正比。如每像素采样数由 16 提高到 64，标准差减半。

## 11、几何表示、曲线和曲面

### 11.1　参数表示和隐式表示

以单位球面为例。参数表示为

$$
p(\theta,\phi)=(\sin\theta\cos\phi,\ \sin\theta\sin\phi,\ \cos\theta)
$$

其中 θ ∈ [0, π]，φ ∈ [0, 2π)。隐式表示为

$$
x^2+y^2+z^2-1=0
$$

设 F(x, y, z) = x² + y² + z² − 1。代入点的坐标，F < 0 表示在球内，F > 0 表示在球外，F = 0 表示在球面上。梯度 ∇F = (2x, 2y, 2z)，在球面上与该处的切平面垂直。

**隐式函数与有符号距离函数（SDF）**　同一个球面也可用 $S(p)=\lVert p\rVert-1$ 表示。取 p = (2, 0, 0)，F(p) = 3，S(p) = 1。两个函数的零等值面均为单位球面，点到球面的距离为 |S(p)| = 1。

### 11.2　Bézier 曲线

二次 Bézier 曲线有三个控制点 P₀、P₁、P₂。取 t ∈ [0, 1]，先在相邻控制点之间做两次线性插值，得到 Q₀ 和 Q₁。再对 Q₀ 和 Q₁ 插值一次。

$$
\begin{gathered}
Q_0=(1-t)P_0+tP_1\\
Q_1=(1-t)P_1+tP_2
\end{gathered}
$$

$$
\begin{gathered}
B(t)=(1-t)Q_0+tQ_1\\
=(1-t)^2P_0+2t(1-t)P_1+t^2P_2
\end{gathered}
$$

比如 P₀(0, 0)、P₁(2, 4)、P₂(4, 0)，取 t = 0.5，得到 Q₀(1, 2)、Q₁(3, 2)，对应曲线上的点 B(0.5) = (2, 2)。

- 曲线经过首、尾控制点，中间控制点一般不在曲线上。
- **[凸包性质](https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/bezier-construct.html)**　t ∈ [0, 1] 时，三个控制点的权重均非负，且和为 1，故曲线位于控制点的凸包内（包含边界）。
- **仿射不变性**　先变换各控制点再插值，与先插值再进行同一仿射变换结果相同。透视除法一般不满足这一性质。

对 B(t) 求导

$$
B'(t)=2(1-t)(P_1-P_0)+2t(P_2-P_1)
$$

[端点处的导数](https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/bezier-der.html)分别为 2(P₁ − P₀)、2(P₂ − P₁)。设相邻两段二次曲线的控制点依次为 P₀、P₁、P₂ 和 R₀、R₁、R₂，参数范围均为 [0, 1]。

- **C⁰ 连续**　P₂ = R₀，两段首尾相接。
- **G¹ 连续**　首尾相接，P₂ − P₁ 和 R₁ − R₀ 非零且同向，长度可以不同。
- **C¹ 连续**　首尾相接，两个端点的一阶导数相等。此例中要求 P₂ − P₁ = R₁ − R₀。

[de Casteljau 算法](https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/Bezier/de-casteljau.html)对相邻控制点逐层线性插值。n 次曲线有 n + 1 个控制点，进行 n 层插值后剩余一个点。

<graphics-figure diagram="bezier"></graphics-figure>

### 11.3　由曲线到曲面

双三次 [Bézier 曲面](https://courses.grainger.illinois.edu/cs418/fa2023/text/bezier.html)有 4 × 4 个控制点。先对每一行按 u 插值，得到 4 个点，再对这 4 个点按 v 插值，得到 S(u, v)。两个参数方向上的切向量叉乘后归一化，可得到曲面法线。

$$
\begin{gathered}
N=\frac{S_u\times S_v}{\|S_u\times S_v\|}\\
S_u=\frac{\partial S}{\partial u},\quad S_v=\frac{\partial S}{\partial v}
\end{gathered}
$$

叉乘为零时无法直接归一化。交换两个切向量的叉乘顺序，法线反向。

### 11.4　三角形网格

点云保存点的位置及相关属性。三角形网格还保存顶点之间的连接关系。对于封闭的三角形流形网格，每条边被两个三角形共用。记边数为 E，三角形数为 F，则 3F = 2E。

- **[Loop 细分](https://www.pbr-book.org/3ed-2018/Shapes/Subdivision_Surfaces)**　一个三角形分为 4 个三角形。对于内部边 AB，设相邻两个三角形的另外两个顶点为 C、D，新顶点取 3(A + B)/8 + (C + D)/8。普通边界边的新顶点取中点。旧顶点的位置也需要根据邻接点更新。
- **[边折叠（Edge Collapse）](https://doc.cgal.org/Manual/3.3/doc_html/cgal_manual/Surface_mesh_simplification/Chapter_main.html)**　将一条边的两个端点合并，更新邻接关系，用于网格简化。对封闭三角网格中一条满足拓扑条件的普通内部边，折叠后减少 1 个顶点、3 条边、2 个面。

## 12、知识点速查

| 相关概念                                                      | 区别及注意事项                                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [点、方向向量](#1齐次坐标homogeneous-coordinates)             | 仿射变换时，点取 w = 1，方向取 w = 0。平移只作用于点。                                    |
| [位置、切向量、法线](#23法线矩阵normal-matrix)                | 世界坐标系下，位置用 M，切向量用 A，法线用 A 的逆转置。A 取 M 的左上 3 × 3 部分（可逆）。 |
| [相机位姿、View](#22视图矩阵view)                             | 若相机到世界的变换为 Rp + C，则世界到相机为 Rᵀ(p − C)。                                   |
| [四元数、旋转角](#3四元数quaternion)                          | 轴角转四元数用 θ/2。q 和 −q 对应同一旋转。                                                |
| [裁剪坐标、NDC、窗口坐标](#43裁剪透视除法和视口变换)          | MVP 得到裁剪坐标。裁剪后除以 w 得 NDC，再进行视口变换。                                   |
| [三角形内外、重心坐标](#52三角形内部判断)                     | 边函数符号判断内外。顶点 A 的权重由其对边 BC 计算。                                       |
| [UV、窗口深度](#62深度值的插值)                               | UV 插值需做透视校正。窗口深度直接按屏幕重心坐标插值。                                     |
| [d、D](#61窗口深度与相机深度)                                 | d 为沿观察轴的深度。正交投影下 D 随 d 线性变化，透视投影下 D 随 1/d 线性变化。            |
| [深度测试、深度写入](#6深度测试z-buffer)                      | 测试决定能否通过，写入决定是否更新深度缓冲。                                              |
| [MSAA、TAA、Mipmap](#72抗锯齿anti-aliasing)                   | 分别涉及像素内多点覆盖测试、历史帧重投影、纹理预滤波。                                    |
| [双线性、三线性](#73纹理采样和双线性插值)                     | 双线性取同一层的 4 个纹素。三线性再对相邻两层的结果插值。                                 |
| [Phong Shading、Blinn-Phong](#82着色频率shading-frequency)    | 前者插值法线后逐片元着色，后者用半程向量计算高光。                                        |
| [凹凸贴图、法线贴图、置换贴图](#83凹凸贴图法线贴图和置换贴图) | 分别使用高度变化、法线方向、几何位移。前两者不改变几何轮廓。                              |
| [PCF、PCSS](#93pcfpercentage-closer-filtering)                | PCF 平均深度比较结果。PCSS 根据遮挡深度估计半影宽度，调整 PCF 范围。                      |
| [反射、折射](#103反射与折射)                                  | 反射时法向分量反向。全反射需从高折射率到低折射率，且入射角大于临界角。                    |
| [射线参数 t、距离](#101射线与三角形)                          | t ≥ 0 时，点到射线起点的距离等于 t 乘方向向量的模长。                                     |
| [隐式函数、SDF](#111参数表示和隐式表示)                       | 同一个零等值面可以对应不同的函数值。SDF 的绝对值为到表面的最短距离。                      |
| [BRDF、BTDF](#85材质及微表面模型)                             | BRDF 表示反射，BTDF 表示透射。                                                            |
| [G¹、C¹ 连续](#112bézier-曲线)                                | 在连接处切向量非零的前提下，G¹ 要求切向量同向，C¹ 还要求长度相等。                        |

**参考资料**

- [GAMES101《现代计算机图形学入门》](https://sites.cs.ucsb.edu/~lingqi/teaching/games101.html)
- [GAMES202《高质量实时渲染》](https://sites.cs.ucsb.edu/~lingqi/teaching/games202.html)
- [Games101 个人学习笔记（全）](https://zhuanlan.zhihu.com/p/1908926165055412168)
