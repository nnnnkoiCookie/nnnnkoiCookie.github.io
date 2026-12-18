---
title: "RGB-D 实时重建排错笔记"
description: "结合 ORB-SLAM2 与 CUDA 稠密重建模块的集成实践，分析 MSVC 链接冲突、内参误读、设备常量异常、体素块分配与跟踪恢复中的故障机制及验证方法。"
pubDatetime: "2026-12-18T00:00:00+08:00"
featured: true
publish: true
draft: false
hideEditPost: true
tags: ["三维重建", "RGB-D", "C++", "OpenCV", "CUDA"]
---

[RGB-D 实时重建系统](../projects/rgbd-dense-reconstruction.md)集成了 ORB-SLAM2 位姿跟踪和 CUDA 稠密建图。调试时，先沿数据流确定异常出现的位置。焦距在上传 GPU 前已接近零，排查重点是主机端的矩阵访问与类型转换。体素池容量在主机端正常、复位内核中却为零，则需要逐项核对参数上传、设备符号和内核读数。

<nav class="note-index" aria-label="故障定位">

- [编译与链接](#windows-静态库链接)
- [内参与反投影](#内参误读与深度反投影)
- [体素池初始化](#cuda-体素池复位)
- [融合与非法访存](#运行时检查)
- [关键帧与跟踪恢复](#关键帧队列与融合控制)
- [计时与统计](#跟踪与建图的计时口径)

</nav>

| 故障现象                       | 首先检查                       | 判断依据                           |
| ------------------------------ | ------------------------------ | ---------------------------------- |
| 静态库生成成功，主程序链接失败 | 链接器的首条具体错误           | 区分对象配置冲突和未解析的外部符号 |
| 初始化成功，反投影坐标异常     | 主机端内参、像素坐标与深度单位 | 用独立标定值核对三维坐标           |
| 体素池复位后无空闲块           | 复位内核读取的容量             | 区分存储分配、参数传递和栈初始化   |
| 首帧无表面或 CUDA 报非法地址   | 分配、压紧、融合各阶段的边界   | 定位首个异常计数或执行失败的内核   |
| 建图停顿或失跟日志持续出现     | 队列等待、位姿和融合状态       | 区分锁竞争、任务积压和恢复期跳帧   |
| 帧率异常或统计时越界           | 样本所属阶段及计时范围         | 对照跟踪、建图和实际融合的帧号     |

## Windows 静态库链接

编译器依据声明生成目标文件，静态库工具把目标文件归档。归档成员可以保留尚未解析的外部引用。生成可执行文件时，链接器才需要为实际使用的引用找到匹配定义，并检查参与链接的目标文件是否兼容。

### LNK2038 · MSVC 运行库配置冲突

**故障现象**　主程序和依赖库均使用 x64 Release，链接器仍报告 `RuntimeLibrary` 不匹配。错误指向的两个目标文件分别采用 `/MT` 和 `/MD`。

<figure class="render-example">

![LNK2038 显示两个 Release 目标文件的 RuntimeLibrary 标记不同。](./assets/rgbd-reconstruction-debugging/msvc-runtime.png)

<figcaption>定位时以报错中的配置项和目标文件为准。此处冲突来自运行库选项。</figcaption>
</figure>

**底层机制**　`/MT` 使用静态 MSVC 运行库，`/MD` 使用 DLL 版运行库。MSVC 可通过 [detect_mismatch](https://learn.microsoft.com/en-us/cpp/preprocessor/detect-mismatch?view=msvc-170) 将兼容性标记写入目标文件。链接器发现同名标记取值不一致时报告 [LNK2038](https://learn.microsoft.com/en-us/cpp/error-messages/tool-errors/linker-tools-error-lnk2038?view=msvc-170)。若报错项是 `_ITERATOR_DEBUG_LEVEL`，应检查标准库迭代器调试级别和构建配置，单独修改运行库选项无法解决该冲突。

| 构建设置                                                                                                          | 作用范围                             |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `add_library(Tracking STATIC …)`                                                                                  | 将 Tracking 的目标文件归档为静态库   |
| [`/MT`、`/MD`](https://learn.microsoft.com/en-us/cpp/build/reference/md-mt-ld-use-run-time-library?view=msvc-170) | 决定各宿主目标文件使用的 MSVC 运行库 |
| `CUDA::cudart_static`                                                                                             | 为目标链接静态 CUDA Runtime          |

**工程处理**　项目将 x64 Release 的宿主代码统一为 `/MT`。除主程序和跟踪库外，还要核对建图模块的 C、C++ 编译命令，以及 NVCC 通过 `-Xcompiler` 转交给 MSVC 的选项。出现 D9025 选项覆盖警告时，检查最终生效的参数。清理配置不一致的旧对象，重建相应静态库后再链接主程序。

**验证**　在 Visual Studio 开发者命令提示符中，用 [`dumpbin /directives`](https://learn.microsoft.com/en-us/cpp/build/reference/directives?view=msvc-170) 检查报错指向的目标文件。以下命令以跟踪模块的对象名为例。

```bat
dumpbin /directives rgbd_tum.obj | findstr /i RuntimeLibrary
dumpbin /directives System.obj   | findstr /i RuntimeLibrary
```

检查 `/FAILIFMISMATCH` 中的 `RuntimeLibrary` 是否一致。对象未输出该标记时，回查生成它的编译命令。手动排除默认库可能隐藏诊断，无法改变已经生成的目标文件所使用的运行库。

### LNK2019 · C 接口声明与实现未完整链接

**故障现象**　网格导出函数 `saveMeshIntoFile` 编译通过，链接主程序时出现多个 `ply_*` 未解析符号。[LNK2019](https://learn.microsoft.com/en-us/cpp/error-messages/tool-errors/linker-tools-error-lnk2019?view=msvc-170) 给出具体引用和调用方，[LNK1120](https://learn.microsoft.com/en-us/cpp/error-messages/tool-errors/linker-tools-error-lnk1120?view=msvc-170) 汇总尚未解析的符号。多个函数具有相同前缀时，优先检查其共同依赖。

<figure class="render-example">

![PLY 导出模块引用的 RPly 函数在链接阶段未找到匹配定义。](./assets/rgbd-reconstruction-debugging/rply-symbols.png)

<figcaption>链接器已载入调用方 VoxelHashingInterface.obj，仍需确认 RPly 函数定义是否进入最终链接。</figcaption>
</figure>

**符号解析**　以 `ply_create` 为例，包含 `rply.h` 后，C++ 编译器可以检查调用参数并生成外部引用。头文件中的 `extern "C"` 使 C++ 调用方按 C 语言链接规则引用函数。函数体由 `rply.c` 提供，声明和语言链接均不能替代实现文件。

**工程处理**　建图工程启用 C、C++ 和 CUDA，将 `rply.c` 按 C 源文件编译并归档到 `voxel_hashing.lib`。主工程直接引用单独构建的 Release 库，构建主程序不会自动重新编译该库。更新源码后需先重建建图库，再核对最终链接路径。

```bat
set "VH=mapping\build\Release\voxel_hashing.lib"
lib /list "%VH%" | findstr /i rply
dumpbin /linkermember:2 "%VH%" | findstr /i ply_create
```

| 检查结果                     | 原因与处理                                                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 归档中缺少 RPly 对象         | 检查 CMake 源文件列表、C 语言支持与目标配置，重建静态库                                                                                                                                |
| 对象存在，符号名不匹配       | 用 [`/LINKERMEMBER:2`](https://learn.microsoft.com/en-us/cpp/build/reference/linkermember?view=msvc-170) 比对实际定义和调用方引用，核对语言链接、调用约定与函数签名                    |
| 库内有匹配定义，主程序仍报错 | 给最终链接命令增加 [`/VERBOSE:LIB`](https://learn.microsoft.com/en-us/cpp/build/reference/verbose-print-progress-messages?view=msvc-170)，核对链接器实际搜索及载入的库路径、平台与配置 |

**验证**　重新链接并导出小规模彩色网格，回读 PLY 文件，检查顶点、面索引和颜色字段。

构建环境与第三方依赖的配置步骤见 [Windows 环境下编译 ORB-SLAM2](./orb-slam2-windows-build.md)。

## 内参误读与深度反投影

### 主机端参数异常与误差来源

**故障现象**　初始化接口返回成功，但建图模块打印的焦距接近零或为零，主点也偏离标定值。打印发生在主机端构造内参之后、上传 GPU 之前，因此先检查相机参数的读取与转换。

<figure class="render-example">

![相机初始化日志中焦距和主点异常，程序仍返回初始化成功。](./assets/rgbd-reconstruction-debugging/camera-intrinsics.png)

<figcaption>初始化状态表示接口执行结果。焦距、主点和深度尺度仍需单独校验。</figcaption>
</figure>

以校正后的针孔模型为例，像素 `(u, v)` 的光轴深度为 `Z`，反投影坐标满足

```text
X = (u − cx) × Z / fx
Y = (v − cy) × Z / fy
```

焦距误读会放大横向或纵向尺度误差。裁剪后未修正主点会引入与深度成正比的偏移。若深度单位转换错误，三个坐标分量会同时缩放。可据此分别检查矩阵访问、图像坐标变换和深度尺度。

### OpenCV 元素访问与浮点转换

**寻址规则**　[`cv::Mat::at<T>`](https://github.com/opencv/opencv/blob/3.4.1/modules/core/include/opencv2/core/mat.inl.hpp#L1016-L1034) 返回指定类型的元素引用，不执行浮点精度转换。对二维单通道矩阵，行起点由 `step[0]` 决定，行内列偏移由 `sizeof(T)` 决定。

```text
元素字节偏移 = row × step[0] + col × sizeof(T)
```

在 `CV_64FC1` 矩阵中，每个元素占 8 字节。以 `at<float>` 访问时，列索引按 4 字节递增，可能将某个双精度元素的一半解释成单精度数，甚至访问错误的列。此类访问违反矩阵类型约定，且可能导致 C++ 未定义行为。Release 构建可能不执行 [`CV_DbgAssert`](https://github.com/opencv/opencv/blob/3.4.1/modules/core/include/opencv2/core/base.hpp#L445-L453) 的元素大小检查。

**小端布局的影响**　连续存储的 3 × 3 双精度内参矩阵每行占 24 字节。按从零开始的下标，`fy` 位于 `K(1, 1)`，字节偏移为 `24 + 8 = 32`。误用 `at<float>(1, 1)` 时，列偏移缩短到 4 字节，读到的是偏移 28 至 31 的内容。在小端机器上，这对应前一元素 `K(1, 0)` 的高 4 字节。该元素通常为零，因此 `fy` 也可能被读成零。**偏移错误源于读写类型不一致，字节序决定读到哪一部分数据。**

**排查方法**　在读取内参前检查 `K.type()`、`K.elemSize()` 和 `K.step[0]`。若类型为 `CV_64FC1`，逐项对比 `at<double>` 读数与传入建图接口的 `fx`、`fy`、`cx`、`cy`。裁剪只改变主点，若焦距也发生变化，优先检查元素类型和索引。

### 内参传递与配准验证

**工程处理**　仅裁剪且不缩放时，保持焦距不变，将主点坐标减去 ROI 左上角偏移。跟踪端从 YAML 读取内参，建图端用 `at<double>` 读取裁剪后的 `K_crop`，通过 JSON 传递数值，再用 `get<float>()` 转换为单精度。

以下为不经过配置序列化时的等价取值示例，增加了输入类型与矩阵尺寸检查。

```cpp
CV_Assert(newK.type() == CV_64FC1 && newK.rows == 3 && newK.cols == 3);
cv::Mat K = newK.clone();
K.at<double>(0, 2) -= roi.x;
K.at<double>(1, 2) -= roi.y;
const float fx = static_cast<float>(K.at<double>(0, 0));
const float fy = static_cast<float>(K.at<double>(1, 1));
const float cx = static_cast<float>(K.at<double>(0, 2));
const float cy = static_cast<float>(K.at<double>(1, 2));
```

**验证方法**

- 在标定输入、裁剪后、建图接口和设备端分别记录焦距与主点。检查数值是否有限，并与当前分辨率、视场角及独立标定值比较。只检查焦距大于零仍会放过极小的异常值。
- 对照已知三维点或独立标定结果检查反投影。使用同一组错误内参完成反投影和再投影，误差可能相互抵消。
- 裁剪后的 `cv::Mat` 可能沿用原图行步长。下游按连续地址访问像素时，需检查 `isContinuous()`，必要时用 `clone()` 复制，或显式传递行步长。
- 同步采集保证两路观测的时间对应关系，像素对应关系还取决于标定和投影模型。深度图重投影后直接裁剪，彩色图经 `remap` 去畸变后裁剪。选取不同距离的物体，在图像中心和边缘叠加深度边界与彩色轮廓，检查两路图像的投影网格是否一致。

## CUDA 体素池复位

### 存储分配、参数上传与内核读取

**故障现象**　主机设置了非零的体素池容量，`cudaMemcpyToSymbol` 返回成功，复位内核读取的容量、桶数和块边长却为零。初始化结束后空闲块计数为零，首帧无法正常分配体素块。

<figure class="render-example">

![主机参数有效，复位内核读取的容量和桶数均为零。](./assets/rgbd-reconstruction-debugging/heap-reset.png)

<figcaption>主机按传入容量配置启动网格，复位内核从设备常量读取循环上界。两者使用不同的参数传递路径。</figcaption>
</figure>

**原因分析**　分配显存、上传配置和初始化数据结构是三个独立步骤。`cudaMalloc` 成功只表示设备存储已分配，数组内容仍需初始化。`cudaMemcpyToSymbol` 成功只表示复制操作针对指定符号完成。最终还需核对消费端内核访问的符号、字段布局和执行顺序。

<figure class="render-example">

![体素池、哈希表和桶锁等数组的显存分配记录。](./assets/rgbd-reconstruction-debugging/scene-allocations.png)

<figcaption>体素池、哈希表与桶锁分别分配显存。各数组的申请字节数由元素数量和实际元素大小决定。</figcaption>
</figure>

**排查顺序**　在同一次运行中记录设备编号、各数组申请的字节数和 API 返回值。分配成功后，依次比较主机端配置、上传端回读值和复位内核中的参数。若三者一致，再检查栈顶下标及对应的块号。

### 空闲栈的初始化与无符号下溢

设体素池容量为 `N`，空闲栈 `d_heap` 保存可分配的块号。项目用 `d_heapCounter[0]` 表示**最后一个可用元素的下标**。当 N 大于零时，正常复位后的空闲块数为 `N`，栈顶为 `N − 1`，初始可见块数为零。

```cpp
// resetHeapKernel 中与空闲栈有关的逻辑，省略体素清零
const unsigned idx = blockIdx.x * blockDim.x + threadIdx.x;
const unsigned n = c_hashParams.m_numSDFBlocks;
if (idx == 0)
    hashData.d_heapCounter[0] = n - 1;
if (idx < n)
    hashData.d_heap[idx] = n - idx - 1;
```

当主机按正容量启动网格，内核却读取到 `n = 0` 时，线程 0 仍会执行减法。32 位无符号整数的 `0u - 1u` 回绕到 `0xffffffff`。按有符号方式打印可能显示为 `-1`，按原计数规则加一后又回绕为零。

与此同时，所有线程均不满足 `idx < n`，空闲栈内容未写入。若桶数也为零，哈希槽和桶锁的清理逻辑同样可能被跳过。**仅修正栈顶数值会留下未初始化的块号和哈希条目。** 应先恢复参数传递，再按正确容量重新初始化整个结构。

### 跨编译单元的设备常量共享

**原因分析**　参数上传函数与复位内核位于不同的 `.cu` 文件。编译时，NVCC 报出 `#20044-D`，提示设备变量的外部声明被当作静态定义处理。若两个编译单元分别持有 `c_hashParams` 的独立副本，`cudaMemcpyToSymbol` 写入的是上传端的副本，复位内核读到的仍是另一份未更新的值。

**符号与执行顺序**　同步操作只能保证先前的写入完成，无法让两份独立的设备变量共享存储。排查时可在上传端回读符号，再从复位内核所在的编译单元读取同一字段。两端读数不一致时，重点检查设备变量的定义位置、链接属性及设备链接输入。

**工程处理**　在共享头文件中用 `extern __constant__` 声明设备常量，由使用端包含该头文件。仅在 `CUDAConstant.cu` 中定义变量并实现上传函数。

```cpp
// VoxelUtilHashSDF.h
extern __constant__ HashParams c_hashParams;
extern "C" void updateConstantHashParams(const HashParams& params);

// CUDAConstant.cu
__constant__ HashParams c_hashParams;

// SceneRepHashSDF.cu，复位内核中
const unsigned n = c_hashParams.m_numSDFBlocks;
```

`extern "C"` 指定宿主包装函数的语言链接。`extern __constant__` 声明设备端变量，跨文件引用由设备链接器解析。两者作用于不同的符号。

项目在创建建图库目标前启用以下 CMake 配置。

```cmake
set(CMAKE_CUDA_SEPARABLE_COMPILATION ON)
set(CMAKE_CUDA_RESOLVE_DEVICE_SYMBOLS ON)
```

[分离编译](https://cmake.org/cmake/help/v3.30/prop_tgt/CUDA_SEPARABLE_COMPILATION.html)允许各编译单元生成可重定位设备代码（RDC）。[设备链接](https://cmake.org/cmake/help/v3.30/prop_tgt/CUDA_RESOLVE_DEVICE_SYMBOLS.html)负责解析跨文件设备符号。静态库的设备链接通常可延迟至最终目标。本工程将建图模块单独构建为预编译库，因此在库目标上完成设备链接。

**构建检查**　核对 [NVCC 构建命令](https://docs.nvidia.com/cuda/archive/12.4.1/cuda-compiler-driver-nvcc/index.html#using-separate-compilation-in-cuda)，确认引用该符号的各个 `.cu` 均启用了 `-rdc=true` 或等效选项，设备链接步骤包含定义端与引用端的目标文件，主程序实际链接了重建后的库。

### 设备参数的双端验证

**诊断实验**　在同一 CUDA 设备和上下文中，固定输入参数并暂停其他写入。检查 `cudaGetSymbolSize` 返回的大小与主机结构体大小一致，再分别从上传端和使用端读取关键字段。

```cpp
// A：上传端，在 CUDAConstant.cu 中回读刚写入的符号
HashParams echo{};
CUDA_CHECK(cudaMemcpyFromSymbol(&echo, c_hashParams, sizeof(echo)));

// B：使用端，将探针与 resetHeapKernel 编译在同一 .cu 文件中
__global__ void readHashParams(unsigned* out) {
    if (blockIdx.x == 0 && threadIdx.x == 0) {
        out[0] = c_hashParams.m_numSDFBlocks;
        out[1] = c_hashParams.m_hashNumBuckets;
        out[2] = static_cast<unsigned>(c_hashParams.m_SDFBlockSize);
    }
}
```

探针输出指向至少可容纳三个 `unsigned` 的设备缓冲区。上传结束后执行探针，检查内核启动和执行状态，再将输出复制到主机。结构体总大小相同仍可能存在字段偏移差异，应逐字段比较。

| 比较结果                 | 下一步检查                                                           |
| ------------------------ | -------------------------------------------------------------------- |
| 上传端回读与主机不一致   | 设备选择、拷贝长度与偏移、结构体布局、后续覆盖写入                   |
| 上传端正确，使用端不一致 | 设备常量是否重复定义、设备链接输入、两个编译单元使用的头文件与编译宏 |
| 两端一致，复位结果异常   | 核对实际复位内核的执行顺序、线程索引、数组长度与复位后写入           |

**验收条件**　对非空池，复位后空闲块数应等于容量，栈顶下标为容量减一，栈内块号互不重复且均在合法范围内，哈希槽及桶锁均处于空闲状态。首次观测新表面后，还需确认产生有效哈希条目并更新体素权重。

## 运行时检查

### 首帧无有效表面的分阶段定位

固定相机位姿，输入一帧深度已知、位于有效融合范围内的平面。沿 `SceneRepHashSDF::integrate` 的执行顺序记录各阶段结果，找到首个不符合预期的中间量。

| 阶段       | 观测量                       | 异常时的检查重点                           |
| ---------- | ---------------------------- | ------------------------------------------ |
| 深度输入   | 参与融合的有效像素数         | 深度单位、无效值、预处理与融合距离上限     |
| 体素分配   | 新建哈希条目数、剩余空闲块数 | 反投影内参、`Twc` 方向、哈希冲突与池容量   |
| 视锥筛选   | 压紧后的可见块数             | 条目有效性、视锥变换、计数器复位和索引边界 |
| 距离场更新 | 表面附近非零权重体素数       | `Tcw` 投影、深度有效性、距离符号与截断区间 |
| 表面渲染   | 有效射线交点数               | 采样邻域、连续有效样本及距离符号变化       |

深度预览和体素融合可以采用不同的距离上限。深度图存在有效像素时，仍可能没有满足融合条件的观测。重复观测已分配区域时，空闲块数保持不变也属于正常情况，此时应检查已有体素的权重或距离是否更新。

### 哈希桶互斥与空闲块分配

**竞争条件**　相邻像素的射线可能同时命中同一空间块。若两个线程都观察到空槽，各自从空闲栈取出块号后写入同一槽位，后一次写入会覆盖前一次写入，导致已消耗的块号失去映射。

**并发控制**　系统分别保护哈希条目和空闲栈。

- `atomicExch` 竞争桶锁。同一轮内由获锁线程写入相应桶的条目。坐标不同的块也可能映射到同一桶，查询时须比较完整块坐标。
- [`atomicSub`](https://docs.nvidia.com/cuda/archive/12.4.1/cuda-c-programming-guide/index.html#atomicsub) 对共享栈顶执行原子递减，返回递减前的下标 `top`。实际块号为 `d_heap[top]`，块号乘以每块体素数才得到体素数组的起始偏移。
- 获取桶锁失败的线程退出本轮。主机在空闲计数发生变化时重置桶锁并重新发起分配。计数不再变化表示本轮未新增分配，仍需检查容量耗尽和冲突链限制。

**扩展 · 空闲栈耗尽保护**　`atomicSub` 保证并发取号时栈顶下标互异，但不会检查空栈。若多个线程先读取剩余容量、再各自递减，最后一个块可能在检查后被其他线程取走。可用 `atomicCAS` 实现条件更新，检测到空栈时直接返回，栈顶被其他线程修改时重新读取并重试。仅在更新成功后读取块号并写入哈希条目。

**验证**　分别使用重复命中同一坐标、不同坐标散列到同一桶、空闲块接近耗尽的输入。检查每个空间块的映射唯一性、已分配块号的范围与剩余空闲量。在不执行回收的测试阶段，新增有效块数应与空闲块数的减少量一致。

### CUDA 700 · 非法访存与异步错误报告

**故障现象**　网格提取阶段在回读设备参数的 `cudaMemcpy` 调用处报告 `cudaErrorIllegalAddress`。该[错误码](https://docs.nvidia.com/cuda/archive/12.4.1/cuda-runtime-api/group__CUDART__TYPES.html)表示设备执行期间发生非法地址访问。报告错误的 API 与触发非法访问的指令可能处于不同阶段。

**定位方法**　CUDA 内核启动通常相对宿主异步执行，后续[内存复制调用](https://docs.nvidia.com/cuda/archive/12.4.1/cuda-runtime-api/group__CUDART__MEMORY.html)可能报告此前的执行错误。在新进程中复现，按复位、分配、压紧、融合、渲染和网格提取的顺序插入诊断同步点。

```cpp
// 调试插桩示例。前序阶段已经同步并检查通过。
resetHeapKernel<<<gridSize, blockSize>>>(hashData);
CUDA_CHECK(cudaGetLastError());
CUDA_CHECK(cudaDeviceSynchronize());
```

启动后立即检查错误有助于发现无效的网格配置。同步时检查返回值用于捕获内核执行期间的错误。缩小到首个失败阶段后，再检查索引范围、指针生命周期和数组实际长度。调试结束后移除额外同步，避免改变正常流水线的计时。

**边界处理**　空闲栈耗尽后继续执行 `d_heap[top]` 可能越界，取块失败时应立即退出该分支。可见块数为零时，跳过以可见块数为网格宽度的内核调用。前者属于内核执行期间的非法访问，后者属于启动配置错误。

## 关键帧队列与融合控制

### C++ 互斥锁与关键帧调度

**运行现象**　局部建图耗时上升后，关键帧从提交到处理的延迟增大。跟踪线程长时间等待队列锁，通常与临界区内的耗时操作有关。若提交很快、入队后却迟迟未被处理，则需比较关键帧产生速率与后端处理速率。

**缩短临界区**　跟踪线程提交关键帧，局部建图线程负责消费。`LocalMapping::ProcessNewKeyFrame` 在同一临界区内读取并移除队首元素，随后在锁外计算词袋。下列代码保留项目中的单消费者处理顺序，调用方已检查队列非空。

```cpp
{
    std::unique_lock<std::mutex> lock(mMutexNewKFs);
    mpCurrentKeyFrame = mlNewKeyFrames.front();
    mlNewKeyFrames.pop_front();
}
mpCurrentKeyFrame->ComputeBoW();
```

`std::unique_lock` 通过 RAII 管理锁的生命周期。退出局部作用域时，锁对象析构并释放互斥锁。词袋计算和地图点维护不再占用队列锁，跟踪线程可以在此期间提交新任务。若扩展为多消费者，判空、读取和移除需由同一临界区保护，避免其他消费者在判空后先取走元素。

**限制关键帧提交**　`Tracking::NeedNewKeyFrame` 先根据帧间隔和跟踪质量筛选关键帧。当局部建图线程繁忙时，前端请求中断局部 BA。该分支在 RGB-D 模式下要求待处理关键帧少于 3 帧才允许插入。该阈值只限制繁忙时的提交，队列本身没有固定容量。

**验证方法**　为同一关键帧记录请求锁、获得锁、入队、出队和处理结束的时间戳。请求锁到获得锁的间隔反映锁竞争，入队到出队的间隔反映任务积压。若两者均正常而主循环仍有停顿，再分别测量相机取帧和 CUDA 稠密融合。稠密融合由主循环按帧调用，独立于 ORB 的关键帧队列。

### 跟踪丢失、重定位与延迟融合

**故障现象**　跟踪模块恢复位姿输出后，日志仍可能连续出现 `Tracking Lost`，TSDF 也未立即更新。主循环对空位姿和重定位缓冲期使用了相同的日志标记，直接按日志行数统计会高估失跟帧数。

**状态控制**　是否调用建图由当前位姿和等待计数共同决定。设缓冲长度为 `B`，进入当前帧时的剩余等待计数为 `k`。

| 输入状态             | 计数更新   | 稠密地图操作                 |
| -------------------- | ---------- | ---------------------------- |
| `Tcw` 为空           | 重置为 `B` | 暂停融合，保留已有地图       |
| `Tcw` 非空且 `k > 0` | 递减一次   | 保持跟踪，暂缓融合           |
| `Tcw` 非空且 `k = 0` | 保持为零   | 求逆得到 `Twc`，调用建图模块 |

缓冲期内再次出现空位姿时重新计数，减少重定位初期位姿波动引起的重影。连续非空只表示位姿持续输出，评估定位精度还需结合特征内点数、重投影误差或参考轨迹。

**验证方法**　按帧记录位姿是否为空、进入本帧时的计数、是否调用融合及接口返回值。分别测试连续跟踪、短时失跟、缓冲期再次失跟和正常恢复。重点核对暂停期间的体素权重是否保持不变，以及恢复后的首个写入帧是否符合状态条件。

## 跟踪与建图的计时口径

### 不等长的阶段样本与容器越界

**样本错配与越界**　跟踪耗时在位姿非空时记录，建图耗时仅在建图调用成功时记录。重定位缓冲期间只增加跟踪样本。若用跟踪数组的长度遍历建图数组，`std::vector::operator[]` 可能越界并触发未定义行为。若分别对两个数组排序，同一下标表示各自的耗时排名，无法据此关联同一帧。

**统计方法**　每个阶段按自身容器累计样本数与耗时，处理空样本和零时长。跨阶段分析采用帧号关联，调试时使用 `at()` 检查访问边界。以下示例计算单阶段平均耗时，输入单位为秒。

```cpp
#include <numeric>
#include <vector>

template <class T>
bool meanMilliseconds(const std::vector<T>& seconds, double& meanMs) {
    if (seconds.empty()) return false;
    const double total = std::accumulate(seconds.begin(), seconds.end(), 0.0);
    if (total <= 0.0) return false;
    meanMs = 1000.0 * total / seconds.size();
    return true;
}
```

### 采集、处理与融合速率

各阶段可能并发执行，也可能因失跟、无效深度或恢复控制而跳过部分帧。单阶段平均耗时的倒数只能反映该阶段的处理能力。测量端到端吞吐量时，应统一计时窗口、明确起止事件并按对应的帧号计数。

| 指标         | 同一时间窗口内的计数依据     |
| ------------ | ---------------------------- |
| 有效采集帧率 | 彩色图与深度图齐全的同步帧对 |
| 位姿输出速率 | 跟踪返回非空位姿的帧         |
| 建图完成速率 | 建图接口成功返回的帧         |
| 有效融合帧率 | 至少更新一个体素的帧         |

**验证方法**　主机端用单调时钟记录相同区间的实际耗时，各项计数分别除以该时长。测量异步 GPU 工作时，可在同一 CUDA 流中记录起止事件并等待结束事件完成。CPU 提交内核的用时不能替代 GPU 执行时间。

[重建演示](../projects/rgbd-dense-reconstruction.md#demo) · [系统数据流](../projects/rgbd-dense-reconstruction.md#系统数据流) · [Windows 编译笔记](./orb-slam2-windows-build.md)
