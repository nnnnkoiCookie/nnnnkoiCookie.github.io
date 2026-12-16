---
title: "CUDA 学习笔记｜从线程索引到 Warp 分化"
description: "从一维、二维和三维索引开始，结合 RGB-D 体素融合与 3DGS 掩膜打包，整理 Warp 调度、SM 占用率、延迟隐藏和分支分化。"
pubDatetime: "2026-12-17T00:00:00+08:00"
featured: false
publish: true
draft: false
hideEditPost: true
tags: ["CUDA", "GPU", "并行计算", "三维重建"]
---

同一张深度图，在代码里我用 `(x, y)` 找像素，读写内存时却只用一个下标。处理三维体素时又多了一个 z 坐标。写 CUDA 核函数时，我习惯把这两件事分开算。**线程负责哪个位置？这个位置的数据存在哪儿？**

## Grid、Block 和 Thread

启动一次核函数（Kernel），就会创建一个网格（Grid）。网格由线程块（Block）组成，每个块又包含一组线程（Thread）。我把 CUDA 提供的四个量分成两组来记。

| 层级     | 当前位置    | 这一层的尺寸                 |
| -------- | ----------- | ---------------------------- |
| 线程块内 | `threadIdx` | `blockDim`，每个方向的线程数 |
| 网格内   | `blockIdx`  | `gridDim`，每个方向的块数    |

不同块里都有 `threadIdx.x = 0` 的线程。要在整个网格中定位一个线程，需要同时知道它所在的块和它在块内的坐标。

**线程块可以有多大？** [CUDA 规格表](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html)中，x、y、z 各维上限分别为 1024、1024、64，每块线程总数上限为 1024。例如 8³ 是 512 个线程，而 16³ 有 4096 个，虽然单看各维都没超限，整个块却放不下。具体设备可以查 [`cudaDeviceProp`](https://docs.nvidia.com/cuda/cuda-runtime-api/structcudaDeviceProp.html) 的 `maxThreadsDim` 和 `maxThreadsPerBlock`。

### 一个线程块里有多少个 Warp

当线程块分配到流式多处理器（SM）上，块内的线程按线性编号分成线程束（Warp）。每个 Warp 有 32 个位置，称为 lane。Warp 0 对应线程 0 到 31，Warp 1 对应线程 32 到 63，以此类推。

<figure class="render-example">

![每块的 Warp 数等于每块线程数除以 warpSize 后向上取整](./assets/cuda-thread-indexing/01-warp-count.png)

</figure>

公式里的 `ceil` 表示向上取整。一个块有 64 个线程时，刚好分成 2 个 Warp。如果只多一个线程，65 个线程就需要 3 个 Warp，最后一个 Warp 只用到 1 个位置。**不同线程块之间不会拼成一个 Warp。**

## 一维索引

图里有 4 个线程块，每块 8 个线程。看上面一排数字，每到一种新的颜色，`threadIdx.x` 就从 0 重新开始。下面的 `blockIdx.x` 才是块的编号。

<figure class="render-example">

![4 个一维线程块的编号从 0 到 3，每个块内的 threadIdx.x 从 0 到 7](./assets/cuda-thread-indexing/02-index-1d.png)

</figure>

```cpp
int i = blockIdx.x * blockDim.x + threadIdx.x;
```

例如，紫色块的编号是 2，前面已有 2 × 8 个线程。块内编号为 3 的线程，在整个网格里的编号就是 `2 × 8 + 3 = 19`。

这张图里一共有 32 个线程。结合上面的公式，每块 8 个线程各占 1 个 Warp，4 个块合计需要 4 个 Warp。

## 二维索引和深度图的行宽

处理图像时，x 表示列，y 表示行。`(threadIdx.x, threadIdx.y)` 指向块内的位置，图里的红点 `(ix, iy)` 则从整张图的左上角开始计数。沿着两条虚线，能分别读出它所在的列和行。

<figure class="render-example">

![二维网格中的红点坐标为 (ix, iy)，在行宽为 nx 的紧密排列数组中，下标为 iy × nx + ix](./assets/cuda-thread-indexing/03-index-2d.png)

</figure>

```cpp
int ix = blockIdx.x * blockDim.x + threadIdx.x;
int iy = blockIdx.y * blockDim.y + threadIdx.y;
if (ix >= nx || iy >= ny) return;

size_t idx = size_t(iy) * nx + ix;
```

我最容易写错的是最后一行。`nx` 是图像每行的像素数，而 `gridDim.x * blockDim.x` 是一行能覆盖的线程数。尺寸刚好整除时，这两个数碰巧相等。

### 如果一行只有 13 个像素

[RGB-D 实时稠密重建系统](../projects/rgbd-dense-reconstruction.md)的光线投射核函数用 8 × 8 的线程块处理图像。拿一张 13 × 6 的小图举例，横向需要 2 个线程块，纵向需要 1 个。每行启动 16 个线程，其中 3 个落在图像右边界之外。

以像素 **(10, 4)** 为例，右边块的起点是 (8, 0)，块内线程坐标是 (2, 4)。我把这个线程用到的三个量并排写下来。

| 想知道什么               | 算法                     | 结果    |
| ------------------------ | ------------------------ | ------- |
| 它在块内排第几           | `4 × 8 + 2`              | 34      |
| 它在图像哪一列、哪一行   | `(1 × 8 + 2, 0 × 8 + 4)` | (10, 4) |
| 应该访问深度数组的哪一项 | `4 × 13 + 10`            | 62      |

若把线程覆盖宽度 16 当成图像行宽，就会读到 `4 × 16 + 10 = 74`。这个下标仍落在 78 个元素以内，却对应另一行的像素 **(9, 5)**。只检查数组有没有越界，发现不了这类错位。

下面用一个简化的核函数单独演示索引。输入是按行紧密存放、以毫米为单位的深度值，输出以米为单位。示例省略了内存分配与数据传输。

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

```cpp
// 主机端，d_mm 和 d_out 已分配好，宽高为正
dim3 block(8, 8);
dim3 grid((width  + block.x - 1) / block.x,
          (height + block.y - 1) / block.y);
toMeters<<<grid, block>>>(d_mm, d_out, width, height);
```

这里还有一个前提。若用 [cudaMallocPitch](https://docs.nvidia.com/cuda/cuda-runtime-api/cuda_runtime_api/group__CUDART__MEMORY.html) 分配二维内存，相邻两行之间可能有填充。此时要按返回的 `pitch` 找到行首，它的单位是**字节**。行宽、内存行距和线程覆盖宽度得分开看。

## 三维索引和体素块

把网格和线程块都扩展到三维，位置的计算方法没变。下图左侧紫色区域表示一个线程块，把它放大，就能在右侧看到块内的橙色线程。

<figure class="render-example">

![左侧在 Grid 中用 blockIdx 定位一个 Block，右侧放大该 Block，用 threadIdx 定位其中的线程](./assets/cuda-thread-indexing/04-index-3d.png)

</figure>

对于按 `[z][y][x]` 存放的连续数组，x 变化最快。假设每行有 `nx` 个元素，每层有 `ny` 行，沿 z 方向走一层，就要跨过 `nx × ny` 个元素。

```cpp
int x = blockIdx.x * blockDim.x + threadIdx.x;
int y = blockIdx.y * blockDim.y + threadIdx.y;
int z = blockIdx.z * blockDim.z + threadIdx.z;
if (x >= nx || y >= ny || z >= nz) return;

size_t index = (size_t(z) * ny + y) * nx + x;
```

把三个坐标换成块内坐标，把尺寸换成 `blockDim`，就得到了三维线程块内的线性线程号。这个编号只在当前线程块内唯一。

```cpp
unsigned tid = (threadIdx.z * blockDim.y + threadIdx.y)
             * blockDim.x + threadIdx.x;
```

### RGB-D 深度融合里的 512 个线程

在 RGB-D 项目里，光线投射按输出像素分配工作，深度融合则按体素分配工作。这里容易把两个“块”混在一起。**体素块组织数据，线程块组织计算。**

项目的 `integrateDepthMapKernel` 用了反过来的映射。一个体素块有 **8 × 8 × 8 = 512** 个体素，启动时给它分配一个包含 512 个线程的**一维**线程块。`blockIdx.x` 用来查当前参与融合的体素块列表，`threadIdx.x` 则还原成块内的三维坐标。

```cpp
unsigned i = threadIdx.x;  // 0…511
unsigned x = i % 8;
unsigned y = (i / 8) % 8;
unsigned z = i / 64;
```

例如 `i = 157`，先跳过两层共 128 个体素，再跳过三行共 24 个，剩下 5 个，得到 **(5, 3, 2)**。加上该块在体素网格中的起始坐标，得到全局体素坐标，再换算到世界空间。要读写体素数组时，则用该块的存储起点加 157。稀疏哈希表里，空间位置和存储位置需要分别计算。

## SM 如何调度线程束

SM 里有执行单元、Warp 调度器、寄存器文件、共享内存和一级缓存。线程块驻留在 SM 上以后，调度器会从已就绪的 Warp 中选出可以发射的指令。

<figure class="render-example">

![双调度器示意图，左侧 Warp 8 的第 11 和第 12 条指令之间穿插了其他 Warp 的指令](./assets/cuda-thread-indexing/05-warp-scheduler.png)

</figure>

沿着左边一列往下看，绿色的 Warp 8 执行完第 11 条指令后，下一条绿色指令并没有紧跟着出现。中间先穿插了蓝色的 Warp 2 和红色的 Warp 14。Warp 8 的执行状态仍保存在 SM 上，等它就绪后就可以继续执行第 12 条指令。

图中画了两个调度器，用来说明不同 Warp 的指令如何交替发射。调度器数量随架构变化，下面用来算占用率的 Volta V100 每个 SM 有 4 个调度器。

### 寄存器和共享内存如何限制占用率

按 [NVIDIA Volta 调优指南](https://docs.nvidia.com/cuda/volta-tuning-guide/index.html)，Tesla V100 的一个 SM 最多驻留 64 个 Warp（2,048 个线程），同时最多驻留 32 个线程块。每个 SM 有 65,536 个 32 位寄存器，换算成容量是 `65,536 × 4 B = 256 KiB`。

假设每块 128 个线程，即 4 个 Warp。要达到 64 个 Warp 的上限，需要同时驻留 16 个这样的块。表中后两行分别将第一行的一项资源用量翻倍。假定共享内存配置为 96 KiB，暂不考虑分配粒度和其他限制。

| 每线程寄存器数 | 每块共享内存 | 最多驻留块数 | 理论占用率 |
| -------------- | ------------ | ------------ | ---------- |
| 32             | 6 KiB        | 16           | 100%       |
| 64             | 6 KiB        | 8            | 50%        |
| 32             | 12 KiB       | 8            | 50%        |

第二行受寄存器限制。每块需要 `128 × 64 = 8,192` 个寄存器，单个 SM 最多能放下 8 个这样的块，共 32 个 Warp。第三行则受共享内存限制，`96 ÷ 12 = 8`，结果相同。

这里的**理论占用率**是资源允许同时驻留的 Warp 数与硬件上限之比。50% 不代表 GPU 有一半时间空闲，100% 也不保证运行最快。我会先用 `cudaOccupancyMaxActiveBlocksPerMultiprocessor` 估算指定核函数能驻留多少个块，再对照实际耗时判断瓶颈。

<figure class="render-example">

![左边是软件中的 Thread、Thread Block 和 Grid，右边是硬件中的 CUDA Core、SM 和 Device](./assets/cuda-thread-indexing/06-hardware.png)

</figure>

回到这张软硬件对照图，我主要看中间一行。一个线程块由一个 SM 执行，而一个 SM 可以同时驻留多个线程块。最上面一行也要结合调度来看，线程并不会一直独占某个 CUDA Core。

## 延迟隐藏

一条算术指令可能在等上一条指令的结果，一条访存指令也可能在等数据返回。具体要等多久，与 GPU 架构、指令类型和缓存命中情况有关。下面这张时间线里，我觉得最值得看的是上下两行中间的差别。

<figure class="render-example">

![上方 Warp 0 等待期间，Warp 2 和 3 继续执行。下方调度器在没有就绪 Warp 时出现空档](./assets/cuda-thread-indexing/07-latency.png)

</figure>

上面一行，Warp 0 等待时，调度器先发射 Warp 2 和 Warp 3 的指令，随后再回到 Warp 0。下面一行的白色空档表示该调度器当时没有可以发射指令的 Warp。**延迟隐藏利用的是等待时间，单次访问本身仍然需要这么久。**

延迟描述一次操作需要等多久，吞吐量描述单位时间能完成多少工作，内存带宽则关注单位时间传输了多少字节。比较带宽时，还要分清理论峰值和实测值。

按 [Little 定律](https://www.nvidia.com/en-us/on-demand/session/gtc25-S72575/)，系统稳定运行时，平均在途请求数等于请求吞吐量乘以平均延迟。假设某类请求平均需要 100 个周期才能完成，希望稳定达到每周期完成 2 个请求，那么平均需要约 `100 × 2 = 200` 个尚未完成的请求。一个 Warp 可以发出多个独立请求，因此不能把 200 直接当成需要驻留的 Warp 数。这也是我算这类题时先写单位的原因。

## 线程束分化

同一个 Warp 中有 32 个线程。如果 16 个线程满足条件，另外 16 个不满足，在 SIMT（单指令、多线程）模型下，下面这段代码怎么执行？

```cpp
if (con) {
    // 执行路径 A
} else {
    // 执行路径 B
}
```

<figure class="render-example">

![横轴为 Warp 内的线程，时间沿纵轴向下。蓝色是共同路径，橙色和绿色是两条分支，紫色表示当前不参与执行的位置](./assets/cuda-thread-indexing/08-divergence.png)

</figure>

图里每一列代表一个线程。沿时间轴从上往下看，蓝色区域里所有线程执行相同的代码。进入分支后，橙色路径上的线程执行时，其余位置显示为紫色。轮到绿色路径时，两组线程的角色对调。最后又回到蓝色的共同路径。

判断分化要看**同一个 Warp 内部**。两个 Warp 各自选择不同的分支，只要各自内部的线程选择一致，就不会因为这个条件产生束内分化。

### 按行和按列划分有何区别

再看一个所有线程都有效的 8 × 8 块。x 方向的编号变化最快，每行 8 个线程，前 4 行组成 Warp 0，后 4 行组成 Warp 1。

- **按列分**，条件是 `threadIdx.x < 4`。每个 Warp 中有 16 个线程走 A、16 个走 B。
- **按行分**，条件是 `threadIdx.y < 4`。Warp 0 的 32 个线程都走 A，Warp 1 的 32 个线程都走 B。

这两个条件会选中不同的像素，直接把 x 改成 y 会改变结果。要减少分化，可以在保持计算结果不变的前提下，把走相同路径的任务尽量分给同一个 Warp。短分支还可能被编译器转换成谓词指令，单凭代码中有几个 `if` 无法推断它会慢多少。

## 3DGS 掩膜为什么要给每行补齐

在[大场景 3DGS 分块重建系统](../projects/large-scene-3dgs.md)中，生成训练掩膜时，要判断一个像素对应的三维点是否落在当前分块的扩展区内。每个像素只需记录一个布尔值，所以一个 Warp 正好可以收集 32 个像素的判断结果。

这里用一维线程块，每块 256 个线程。程序把每行分配的线程数向上补齐到 32 的倍数，让每个 Warp 只处理一行中的像素。假设宽度为 35 个像素，三种宽度各有用途。

| 用途       | 每行占用      | 第二行从哪里开始 |
| ---------- | ------------- | ---------------- |
| 线程分工   | 64 个线程位置 | 全局线程号 64    |
| 输入深度图 | 35 个深度值   | 元素下标 35      |
| 输出掩膜   | 5 个字节      | 字节偏移 5       |

第一组线程处理第 0 至 31 列。第二组只有前三个位置对应真实像素，第 35 至 63 列不读深度，判断结果保留为 `false`。在这份实现里，整组线程都会执行 [`__ballot_sync`](https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/cpp-language-extensions.html)，把各自的判断合成一个 32 位整数。

假设最后三个像素依次是「保留、保留、丢弃」。lane 0 对应最低位，因此投票结果的低三位写成 `011`。为了让 PNG 每个字节的最高位对应最左边的像素，lane 0 用 `__brev` 翻转 32 位的顺序，只写出最高的一个字节 `11000000`，也就是 `0xC0`。另外三个字节超过了这一行的范围，跳过不写。

前面做深度单位换算时，越界线程可以直接返回。这里则让补齐的线程保留 `false`，一起参加投票。这样看投票结果的每一位，就能知道它对应哪一列。

下次再读一个 CUDA 核函数，我会先挑一个靠近边界的线程，手算它的块内编号、数据坐标和数组下标。确认它读写的位置正确后，再看同一 Warp 里的其他线程访问哪里、走哪条路径，最后结合寄存器和共享内存用量分析性能。

## 查阅资料

- [CUDA Programming Guide · 线程层级与执行模型](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html)
- [CUDA Programming Guide · 编写 SIMT 核函数](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)
- [CUDA C++ Best Practices Guide · 占用率与分支优化](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html)
