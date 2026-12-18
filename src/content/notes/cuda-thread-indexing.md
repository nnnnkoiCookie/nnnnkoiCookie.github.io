---
title: "CUDA 学习笔记"
description: "记录 CUDA 线程索引的计算，线程束的划分、调度及分化。附 RGB-D 深度融合和 3DGS 分块 Mask 生成中的例子。"
pubDatetime: "2026-12-17T00:00:00+08:00"
featured: false
publish: true
draft: false
hideEditPost: true
tags: ["CUDA", "GPU", "并行计算", "三维重建"]
---

## 1、线程的编号

内存是按一维线性编址的。为方便写程序，处理图像时一般采用二维索引，处理三维数据时可以采用三维索引。

a. 在线程块（Block）中，每个线程有唯一的编号 **`threadIdx`**（可以是三维的编号）。<br>
b. 在网格（Grid）中，每个线程块也有唯一的编号 **`blockIdx`**。<br>
c. 根据上述两个编号即可确定一个线程在网格中的位置。

`blockDim` 即一个线程块中各个方向上的线程数，`gridDim` 即网格中各个方向上的线程块数。

单个 Block 的最大线程数为 **1024**。`blockDim.x`、`blockDim.y`、`blockDim.z` 的最大值分别为 1024、1024、64（见 [CUDA 规格表](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html)）。

注意这里还要判断三个方向上线程数的乘积。比如设置 `dim3 block(16, 16, 16)`，虽然各个方向均没有超出限制，但是 16 × 16 × 16 = 4096，超过了单个 Block 的最大线程数。

具体可查看 [`cudaDeviceProp`](https://docs.nvidia.com/cuda/cuda-runtime-api/structcudaDeviceProp.html) 中的 `maxThreadsDim` 和 `maxThreadsPerBlock`。

## 2、线程束（warp）

线程块分配到 SM（Streaming Multiprocessor，流式多处理器）上执行。同一个线程块中，按线性编号每 32 个相邻的线程组成一个线程束（warp）。线程在线程束内的编号为 lane ID，取值为 0～31。

**warp 0**　thread 0，thread 1，……，thread 31<br>
**warp 1**　thread 32，thread 33，……，thread 63<br>
……

每个线程块包含的线程束个数按下式计算（`ceil` 即向上取整）。

<figure class="render-example">

![每块的 Warp 数等于每块线程数除以 warpSize 后向上取整](./assets/cuda-thread-indexing/01-warp-count.png)

</figure>

比如一个线程块中有 65 个线程，则需要 3 个线程束，最后一个线程束中只有 1 个有效线程。

## 3、一维 idx 索引

<figure class="render-example">

![4 个一维线程块的编号从 0 到 3，每个块内的 threadIdx.x 从 0 到 7](./assets/cuda-thread-indexing/02-index-1d.png)

</figure>

```cpp
int idx = blockIdx.x * blockDim.x + threadIdx.x;
```

全局索引 = 所在 block 的编号 × block 的大小 + block 内线程的编号。

如上图，共有 4 个线程块，每个线程块有 8 个线程。以紫色的线程块为例，`blockIdx.x = 2`，当 `threadIdx.x = 3` 时，`idx = 2 × 8 + 3 = 19`。

注意这里一共只有 32 个线程。由于**不同线程块中的线程不能划分到同一个线程束中**，故图中共有 4 个线程束。

## 4、二维 idx 索引

`(ix, iy)` 即整个网格中某一个线程的**全局索引**。

`(threadIdx.x, threadIdx.y)` 为**局部索引**，只能索引当前线程块中的线程。不同线程块中有相同的局部索引值。访问块内的共享内存时可以直接用局部索引。

```cpp
int ix = blockIdx.x * blockDim.x + threadIdx.x;  // col，列方向（x）
int iy = blockIdx.y * blockDim.y + threadIdx.y;  // row，行方向（y）
```

<figure class="render-example">

![二维网格中的红点坐标为 (ix, iy)，在行宽为 nx 的紧密排列数组中，下标为 iy × nx + ix](./assets/cuda-thread-indexing/03-index-2d.png)

</figure>

如上图，图像的宽、高分别为 `nx`、`ny`。假设图像按行连续存放，红点上面有 `iy` 行，左侧有 `ix` 个像素点，故对应的一维下标为 `iy * nx + ix`。

计算下标前先判断边界条件。

```cpp
if (ix >= nx || iy >= ny) return;
size_t idx = size_t(iy) * nx + ix;
```

注意这里的 `nx` 为**图像的宽度**，`gridDim.x * blockDim.x` 为 x 方向上分配的线程数。线程块个数向上取整后，分配的线程数可能大于图像的宽度。

比如图像大小为 13 × 6，线程块大小为 8 × 8，x 方向需要 2 个线程块，即一行有 16 个线程。以像素点 `(10, 4)` 为例。

- 所在线程块的编号为 `(1, 0)`，块内的线程编号为 `(2, 4)`。
- 线程在块内的线性编号为 `4 × 8 + 2 = 34`。
- 该像素点在数组中的下标为 `4 × 13 + 10 = 62`。

若将行宽取为 16，则下标为 `4 × 16 + 10 = 74`。数组共有 78 个元素，**虽然没有越界，但是读取的是 (9, 5) 对应的像素值。**

若采用 [`cudaMallocPitch`](https://docs.nvidia.com/cuda/cuda-runtime-api/cuda_runtime_api/group__CUDART__MEMORY.html) 分配显存，则相邻两行的起始地址相差 `pitch` 个**字节**，计算行首地址时需要考虑每行的填充。

## 5、三维 idx 索引

<figure class="render-example">

![左侧在 Grid 中用 blockIdx 定位一个 Block，右侧放大该 Block，用 threadIdx 定位其中的线程](./assets/cuda-thread-indexing/04-index-3d.png)

</figure>

左图中紫色部分为一个线程块，右图为该线程块放大后的示意图，橙色部分为其中的一个线程。

同二维索引，假设三维数组按 `[z][y][x]` 的顺序连续存放，每行有 `nx` 个元素，每层有 `ny` 行，则一层共有 `nx × ny` 个元素。

```cpp
int x = blockIdx.x * blockDim.x + threadIdx.x;
int y = blockIdx.y * blockDim.y + threadIdx.y;
int z = blockIdx.z * blockDim.z + threadIdx.z;
if (x >= nx || y >= ny || z >= nz) return;

size_t index = (size_t(z) * ny + y) * nx + x;
```

若只计算当前线程块内的线性编号 `tid`，则每行有 `blockDim.x` 个线程，每层有 `blockDim.y` 行。

```cpp
unsigned tid = (threadIdx.z * blockDim.y + threadIdx.y)
             * blockDim.x + threadIdx.x;
```

多维线程块也是按照上述 `tid` 划分线程束，即 **x 方向的编号先增加，其次为 y，最后为 z**。

## 6、线程束的调度

CUDA 核函数执行时，一个 SM 中可以同时驻留多个线程块，每个线程块又划分为若干个线程束。线程束调度器（Warp Scheduler）从就绪的线程束中选择并发射指令。

<figure class="render-example">

![双调度器示意图，左侧 Warp 8 的第 11 和第 12 条指令之间穿插了其他 Warp 的指令](./assets/cuda-thread-indexing/05-warp-scheduler.png)

</figure>

如上图左侧，warp 8 的第 11 条指令和第 12 条指令之间，穿插了 warp 2 的第 42 条指令、warp 14 的第 95 条指令等。在此过程中，warp 8 中各个线程的寄存器等状态仍保留在 SM 中。

图中以 2 个线程束调度器为例。不同架构下调度器的个数有所区别，Tesla V100 的每个 SM 中有 4 个线程束调度器。

## 7、SM 的占用率（Occupancy）

下面以 [NVIDIA Volta 调优指南](https://docs.nvidia.com/cuda/volta-tuning-guide/index.html)中的 Tesla V100 为例，单个 SM 的相关参数如下。

- 最多驻留 32 个线程块，最多驻留 64 个线程束，即 64 × 32 = 2048 个线程。
- 共有 65536 个 32 位寄存器，即 65536 × 4 B = 256 KiB。
- 每个 SM 最多可配置 96 KiB 的共享内存。

**理论占用率 = 当前核函数在一个 SM 上最多能驻留的线程束数 / 该 SM 支持的最大线程束数。**

假设一个线程块有 128 个线程，即 4 个线程束。要达到 100% 的占用率，一个 SM 中需要同时驻留 64 / 4 = 16 个线程块。下表中共享内存按 96 KiB 计算（暂不考虑分配粒度及其他限制）。

| 每线程寄存器数 | 每块共享内存 | 最多驻留块数 | 理论占用率 |
| -------------- | ------------ | ------------ | ---------- |
| 32             | 6 KiB        | 16           | 100%       |
| 64             | 6 KiB        | 8            | 50%        |
| 32             | 12 KiB       | 8            | 50%        |

a. 每个线程使用 64 个寄存器时，一个线程块就需要 128 × 64 = 8192 个寄存器。故一个 SM 中最多能驻留 65536 / 8192 = 8 个线程块，占用率为 8 × 4 / 64 = 50%。

b. 每个线程使用的寄存器数仍为 32，若每个线程块使用 12 KiB 的共享内存，则最多能驻留 96 / 12 = 8 个线程块，占用率同样为 50%。

注意寄存器数按**每个线程**计算，共享内存大小按**每个线程块**计算。

可通过 `cudaOccupancyMaxActiveBlocksPerMultiprocessor` 查询指定核函数在一个 SM 上最多能驻留的线程块数。理论占用率为 50% 并不代表 SM 有一半时间空闲。

## 8、线程块与 SM 的对应关系

<figure class="render-example">

![左边是软件中的 Thread、Thread Block 和 Grid，右边是硬件中的 CUDA Core、SM 和 Device](./assets/cuda-thread-indexing/06-hardware.png)

</figure>

如上图，左侧为程序中划分的 Thread、Thread Block 和 Grid，右侧为硬件中的 CUDA Core、SM 和 Device。

**同一个线程块中的线程均在同一个 SM 上执行，一个 SM 上可以同时驻留多个线程块。**

以上表中每个线程使用 64 个寄存器的情况为例，一个 SM 上可驻留 8 × 128 = 1024 个线程。这里的 1024 为驻留线程数，不能由此得出一个 SM 中有 1024 个 CUDA Core。

## 9、延迟隐藏

a. 假设 warp 0 中某条指令需要用到上一次访存的结果，数据还未返回。在 warp 0 等待的过程中穿插执行其他线程束的指令，即延迟隐藏。

<figure class="render-example">

![上方 Warp 0 等待期间，Warp 2 和 3 继续执行。下方调度器在没有就绪 Warp 时出现空档](./assets/cuda-thread-indexing/07-latency.png)

</figure>

如上图，调度器 0 在这段时间内先后调度了 warp 2 和 warp 3，warp 0 本次访存所需的时间并没有缩短。调度器 1 对应的空白部分表示当时没有就绪的线程束可供调度。

b. **延迟、吞吐量和带宽**

以访存为例，一次请求从发出到完成所需的时间即延迟。按请求数计算，吞吐量为单位时间内完成的请求个数。实际传输的数据量除以所用的时间即实测带宽，一般用 GB/s 表示。

根据 [Little 定律](https://www.nvidia.com/en-us/on-demand/session/gtc25-S72575/)，在稳定状态下，**平均未完成的请求数 = 平均延迟 × 平均吞吐量**。

比如一次访存平均需要 100 个时钟周期，每个时钟周期平均完成 2 个请求，则平均有 100 × 2 = 200 个请求尚未完成。由于一个线程束可以发出多个相互独立的请求，故这里的 200 为请求数，不能直接当作线程束的个数。

## 10、线程束分化

```cpp
if (con)
{
    // 执行代码段 A
}
else
{
    // 执行代码段 B
}
```

假设这段代码是核函数的一部分，一个线程束中有 16 个线程满足 `con`，执行 `if` 中的代码段，另外 16 个线程不满足 `con`，执行 `else` 中的代码段。**同一个线程束中的线程执行了不同的分支，即线程束分化。**

线程束采用 SIMT（单指令多线程）的方式执行。上述两个分支的执行过程如下图所示。

<figure class="render-example">

![横轴为 Warp 内的线程，时间沿纵轴向下。蓝色是共同路径，橙色和绿色是两条分支，紫色表示当前不参与执行的位置](./assets/cuda-thread-indexing/08-divergence.png)

</figure>

图中每一列代表一个线程。执行 `if` 中的代码时（橙色部分），不满足 `con` 的线程暂不参与执行（紫色部分）。同理，执行 `else` 中的代码时（绿色部分），满足 `con` 的线程暂不参与执行。每个分支中只有部分线程参与计算，并行度降低。分支结束后再一起执行蓝色部分的代码。

**注意线程束分化研究的是同一个线程束中的线程。** 以 8 × 8 的线程块为例，由于 x 方向的编号先增加，故前 4 行为 warp 0，后 4 行为 warp 1（假设 64 个线程均有效）。

a. 当 `con` 为 `threadIdx.x < 4` 时，每行前 4 个线程执行 `if`，后 4 个执行 `else`。故两个线程束内部均产生分化。

b. 当 `con` 为 `threadIdx.y < 4` 时，前 4 行（warp 0）均执行 `if`，后 4 行（warp 1）均执行 `else`，此时没有产生线程束分化。

上述两个条件对应的像素点不同，不能直接替换。实际处理时，在保证计算结果不变的前提下，尽量将执行相同分支的任务分配到同一个线程束中。对于较短的分支，编译器也可能采用谓词指令。

## 补充说明

### 1、RGB-D 深度图的索引

在 [RGB-D 实时稠密重建系统](../projects/rgbd-dense-reconstruction.md)中，光线投射时采用 8 × 8 的线程块，一个线程对应一个像素点。

下面以深度值的单位换算（mm 转 m）为例，说明第 4 点中二维索引的计算过程。假设输入、输出数组均按行连续存放，省略显存分配及数据拷贝的过程。

```cpp
__global__ void toMeters(const unsigned short* mm, float* out,
                         int width, int height) {
    int x = blockIdx.x * blockDim.x + threadIdx.x;
    int y = blockIdx.y * blockDim.y + threadIdx.y;
    if (x >= width || y >= height) return;

    size_t i = size_t(y) * width + x;
    out[i] = mm[i] * 0.001f;
}
```

核函数的调用如下。

```cpp
// 主机端，d_mm 和 d_out 已分配好，宽高为正
dim3 block(8, 8);
dim3 grid((width  + block.x - 1) / block.x,
          (height + block.y - 1) / block.y);
toMeters<<<grid, block>>>(d_mm, d_out, width, height);
```

当 `width = 13`、`height = 6` 时，`grid.x = 2`，`grid.y = 1`，共启动 2 × 8 × 8 = 128 个线程。图像有 13 × 6 = 78 个像素点，其余 50 个线程在判断边界条件时直接返回。

### 2、RGB-D 深度融合过程中体素的索引

`integrateDepthMapKernel` 中一个体素块的大小为 8 × 8 × 8，共有 512 个体素。这里采用的是**一维线程块**，一个线程块包含 512 个线程，每个线程处理一个体素。

`blockIdx.x` 用来索引当前参与融合的体素块列表，由 `threadIdx.x` 计算出当前体素在体素块中的三维坐标。相当于第 5 点中由三维坐标计算线性编号的逆过程。

```cpp
unsigned i = threadIdx.x;  // 0…511
unsigned x = i % 8;
unsigned y = (i / 8) % 8;
unsigned z = i / 64;
```

比如 `threadIdx.x = 157`，由于 157 = 2 × 64 + 3 × 8 + 5，故该体素在体素块中的坐标为 `(5, 3, 2)`。

这里需要注意，计算体素的空间位置时，需要加上当前体素块在体素网格中的起始坐标。访问体素数组时，则在当前体素块对应的存储起始下标上加 157。

<span id="33dgs-分块重建中掩膜的生成"></span>

### 3、3DGS 分块 Mask 的生成

[大场景 3DGS 分块重建系统](../projects/large-scene-3dgs.md)中，根据深度值将像素点反投影到三维空间，判断该点是否在当前分块的扩展区域内。一个像素点的判断结果用 1 bit 即可表示，故一个线程束中 32 个线程的判断结果刚好可以用一个 32 位无符号整数存放。

程序中采用一维线程块，每个线程块包含 256 个线程。为使同一个线程束中的线程对应同一行的像素点，将每行分配的线程数向上补齐到 32 的整数倍。

假设图像宽度为 35，第 1 行的前 32 个像素点对应 warp 0，剩下的 3 个像素点对应 warp 1。如果不补齐，则第 2 行的第 1 个像素点也分配到了 warp 1 中。

| 用途       | 每行占用    | 第 2 行起始位置 |
| ---------- | ----------- | --------------- |
| 线程分工   | 64 个线程   | 全局线程号 64   |
| 输入深度图 | 35 个深度值 | 元素下标 35     |
| 输出 Mask  | 5 个字节    | 字节偏移 5      |

注意这里补齐的是**每行分配的线程数**，深度图每行仍然只有 35 个深度值。输出 Mask 按位存储，每 8 个像素占 1 字节，因此每行需要 5 字节。

以第 1 行的 warp 1 为例，只有前 3 个线程对应有效的像素点，其余 29 个线程不读取深度值，判断结果置为 `false`。32 个线程均参与 [`__ballot_sync`](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html) 投票。

假设最后 3 个像素点的判断结果依次为 1、1、0。

a. 线程束中第 1 个线程（lane 0）对应投票结果的最低位，故结果的低 3 位为 `011`。

b. 写入 1 bit 的 PNG 图像时，最左侧的像素点对应字节的最高位。故由 lane 0 调用 `__brev`，将 32 位的顺序反转，取最高的一个字节 `11000000`（即 `0xC0`），写到该行的第 5 个字节。

注意，前面进行深度值单位换算时，超出图像范围的线程可以直接 `return`。这里整个线程束参与投票，补齐的线程也要执行 `__ballot_sync`。

## 参考资料

- [CUDA Programming Guide · 线程层级与执行模型](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html)
- [CUDA Programming Guide · 编写 SIMT 核函数](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)
- [CUDA C++ Best Practices Guide · 占用率与分支优化](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
