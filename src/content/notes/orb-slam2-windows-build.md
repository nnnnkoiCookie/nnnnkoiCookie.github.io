---
title: "Windows 环境下编译 ORB-SLAM2"
description: "在 Windows 下配置依赖，使用 CMake 和 Visual Studio 编译 DBoW2、g2o、Pangolin 和 ORB-SLAM2。"
pubDatetime: "2025-11-24T14:08:53+08:00"
featured: false
publish: true
draft: false
hideEditPost: true
tags: ["windows"]
---

本文记录 ORB-SLAM2 的依赖配置和编译步骤。集成 CUDA 稠密建图模块时遇到的运行库冲突、RPly 链接错误和设备常量异常，见 [RGB-D 实时重建排错笔记](./rgbd-reconstruction-debugging.md)。

- [前言](#前言)
- [1、环境配置](#1环境配置)
  - [1.1 Boost安装](#11-boost安装)
  - [1.2 Opencv安装](#12-opencv安装)
  - [1.3 glew安装](#13-glew安装)
- [2、编译ORB-SLAM2的Thirdparty](#2编译orb-slam2的thirdparty)
  - [2.1 编译DBoW2](#21-编译dbow2)
  - [2.2 编译g2o](#22-编译g2o)
  - [2.3 编译Pangolin](#23-编译pangolin)
- [3、编译ORB-SLAM2](#3编译orb-slam2)

## 前言

本记录以 Visual Studio 2022 的 x64 Release 工程为例，最终生成可供跟踪程序链接的 ORB_SLAM2.lib。<br>
本文仅供学习参，记录学习过程，如有侵权立刻下架。

<em>本次在windows下部署的程序都是采用静态多线程（/MT）的方式，如果不同的依赖库分别采用了动态和静态的编译方式，则会导致运行时库不同导致编译错误，请读者注意编译的类型选项。</em>

<strong>工具</strong>：VS2022、MSVC143、Cmake 3.30.8、 Opencv 3.4.1、 Boost(Windows10下使用了1.83.0版本，Windows10下使用了1.89.0版本，具体原因参见后文)、 GLEW 2.1.0。

感谢在互联网上分享经验的作者，本文参考如下链接：<br>
<strong>ORB-SLAM2</strong>windows修改版本：[https://github.com/Phylliida/orbslam-windows](https://github.com/Phylliida/orbslam-windows)

## 1、环境配置

Visual Studio 2022 和 Cmake 的安装不做过多赘述，读者请自行在互联网上搜索教程参考。

### 1.1 Boost安装

官方网站1.83.0：[https://www.boost.org/releases/1.83.0/](https://www.boost.org/releases/1.83.0/)<br>
官方网站1.89.0：[https://www.boost.org/releases/1.89.0/](https://www.boost.org/releases/1.89.0/)<br>
这里需要说明，笔者分别在Windows10和11系统上编译部署过Boost 1.83.0版本 和 1.89.0版本 ，但是在不同操作系统版本编译并不兼容，出现了编译错误，故读者需要<strong>确定自己的操作系统版本</strong>下载正确的Boost版本。下面以 Boost1.83.0版本 为例。<br>
如下图右上角可以选择版本，下载windows版本的压缩包即可。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/01.png)<br>
下载完后解压，进入文件夹双击bootstrap.bat文件，生成b2.exe。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/02.png)<br>
下面注意，<strong>不要直接运行b2.exe！！！</strong> <strong>不要直接运行b2.exe！！！</strong> <strong>不要直接运行b2.exe！！！</strong><br>
后面需要用到 libboost_serialization-vc143-mt-s-x64-1_83.lib 这个lib文件，是-mt-s静态的运行文件，直接运行并不能够得到。<br>
需要在目录文件下运行如下指令：

```bash
.\b2.exe link=static runtime-link=static
```

指令自动搜索本机的编译器，等待漫长的编译（时间挺久的），编译完成即可。

### 1.2 Opencv安装

笔者使用的是Opencv 3.4.1 版本，测试了3系列的版本基本上没什么问题，但是4系列的版本有函数名称修改，不适配目前的ORB-SLAM2的代码（有能力的读者可以自行修改对应内容），故使用Opencv 3.4.1版本。<br>
<strong>官方网址</strong>：[https://opencv.org/releases/](https://opencv.org/releases/)<br>
选择windows版本，下载得到 opencv-3.4.1-vc14_vc15.exe 。不要下载源码自行编译，会很麻烦。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/03.png)<br>
双击 <strong>opencv-3.4.1-vc14_vc15.exe</strong> 安装到指定目录即可，笔者这里安装到了<strong>D:&#92;Tools&#92;opencv3.4.1</strong><br>
将opencv添加到环境变量里：<strong>D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;x64&#92;vc14&#92;bin</strong> 和 <strong>D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;x64&#92;vc15&#92;bin</strong><br>
读者可自行查阅资料，检查opencv是否安装成功。

### 1.3 glew安装

<strong>版本2.1.0官方网址</strong>：[https://sourceforge.net/projects/glew/files/glew/2.1.0/](https://sourceforge.net/projects/glew/files/glew/2.1.0/)<br>
glew是ORB-SLAM2编译Pangolin时必须的，没有glew的支持会导致Pangolin编译失败，对于ORB-SLAM2则是非必要的。<br>
可按照图片的注释下载两个文件，并且将glew-2.1.0-win32的bin和lib目录下的内容拷贝到glew-2.1.0使用。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/04.png)

## 2、编译ORB-SLAM2的Thirdparty

<strong>项目链接</strong>：[https://github.com/Phylliida/orbslam-windows](https://github.com/Phylliida/orbslam-windows)

### 2.1 编译DBoW2

1、修改 Thirdparty 文件夹下 DBoW2 的 CMakeLists.txt ，调整opencv为自己的路径，下面如笔者的路径：<br>
`set(OpenCV_DIR "D:/Tools/opencv3.4.1/build")`<br>
`find_package(OpenCV 3.4.1 QUIET)`<br>
2、DBoW2目录下新建<br>
3、打开 Cmake GUI，分别选中DBoW2文件夹和DBoW2/build文件夹![在这里插入图片描述](./assets/orb-slam2-windows-build/05.png)<br>
4、点击Configure，选择Cmake配置如下图<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/06.png)<br>
5、Configure后出现很多红色，没有关系，点击Generate，然后Open Project。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/07.png)<br>
6、进入VS2022后选择项目配置为Release x64。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/08.png)<br>
7、右键DBoW2选择属性<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/09.png)<br>
8、属性 ==&gt; 常规 ==&gt; 配置类型 ==&gt; 静态库(.lib)<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/10.png)<br>
9、高级 ==&gt; 目标文件扩展名 ==&gt; .lib<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/11.png)<br>
10、C/C++ ==&gt; 代码生成 ==&gt; 运行库 ==&gt; 多线程 (/MT)<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/12.png)<br>
14、VC++ 目录 ==&gt; 包含目录加入opencv的目录：<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include&#92;opencv<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include&#92;opencv2

15、VC++ 目录 ==&gt; 库目录加入opencv的库目录：<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;x64&#92;vc15&#92;lib<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/13.png)<br>
16、配置完成后点击应用和确定。<br>
右键右侧的ALL_BUILD ==&gt; 生成。<br>
会出现很多warning，没关系。<br>
出现：`========== 生成: 3 成功，0 失败，0 最新，0 已跳过 ==========`<br>
在DBoW2&#92;lib&#92;Release下出现DBoW2.lib

### 2.2 编译g2o

1、g2o目录下新建build文件夹<br>
2、打开 Cmake GUI，分别选中g2o文件夹和g2o&#92;build文件夹<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/14.png)<br>
3、点击Configure,配置同上.<br>
4、点击Generate，然后Open Project。<br>
5、进入VS2022选择<strong>Release和x64</strong>。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/15.png)<br>
6、右键g2o打开属性页面<br>
7、属性 ==&gt; 常规 ==&gt; 配置类型 ==&gt; 静态库(.lib)<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/16.png)<br>
8、高级 ==&gt; 目标文件扩展名 ==&gt; .lib<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/17.png)<br>
9、C/C++ ==&gt; 预处理器 ==&gt; 预处理器定义 ==&gt; 加入WINDOWS<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/18.png)

10、C/C++ ==&gt; 代码生成 ==&gt; 运行库 ==&gt; 多线程 (/MT)<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/19.png)<br>
11、右键右侧的ALL_BUILD ==&gt; 生成。<br>
时间会比DBoW2久一些，会出现很多warning，没关系。<br>
出现：`========== 生成: 3 成功，0 失败，0 最新，0 已跳过 ==========`<br>
在g2o&#92;build&#92;Release下出现g2o.lib

### 2.3 编译Pangolin

1、Pangolin目录下新建build文件夹<br>
2、可以注释Pangolin文件夹Cmakelists.txt中`add_subdirectory("test")`，这样后面编译的时候就不会出错。（这个文件我们用不到，否则会出现：无法打开输入文件“pthread.lib”的错误，但是不影响使用）<br>
3、打开 Cmake GUI，分别选中Pangolin文件夹和Pangolin&#92;build文件夹<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/20.png)<br>
4、点击Configure后配置好编译器，取消勾选BUILD_EXAMPLES, BUILD_ETERN_GLEW, BUILD_ETERN_LIBJPNG, BUILD_ETERN_LIBPNG这四项内容。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/21.png)<br>
5、再次点击configure，出现报错，选择GLEW的包含目录和库文件。注意此时我们的GLEW文件中lib文件夹中的内容已经补充上去，没有内容的读者参考前文的内容。注意这里选择的是<strong>glew32s.lib</strong>。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/22.png)<br>
6、再次点击configure，出现“Configuring done”后，generate，然后Open Project，进入VS2022。<br>
不用管下面红色的JPEG和ZLIB。<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/23.png)<br>
7、配置Release和x64<br>
属性 ==&gt; 常规 ==&gt; 配置类型 ==&gt; 静态库(.lib)<br>
高级 ==&gt; 目标文件扩展名 ==&gt; .lib<br>
C/C++ ==&gt; 代码生成 ==&gt; 运行库 ==&gt; 多线程 (/MT)<br>
你会发现都是配置好的

8、右键右侧的ALL_BUILD ==&gt; 生成。<br>
出现：`========== 生成: 3 成功，0 失败，0 最新，0 已跳过 ==========`<br>
在Pangolin&#92;build&#92;src&#92;Release下出现pangolin.lib

## 3、编译ORB-SLAM2

修改ORB-SLAM2文件下的Cmakelists.txt的opencv路径：<br>
`set(OpenCV_DIR "D:/Tools/opencv3.4.1/build")`<br>
`find_package(OpenCV 3.4.1 QUIET)`<br>
同时修改g2o的lib路径<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/24.png)<br>
1、在ORB-SLAM2的文件目录下创建build文件夹<br>
2、CmakeGUI设置文件目录和build目录<br>
3、点击Configure,配置同上.<br>
4、点击Generate，然后Open Project。<br>
5、配置Release和x64<br>
6、右键ORB_SLAM2选择属性<br>
7、属性 ==&gt; 常规 ==&gt; 配置类型 ==&gt; 静态库(.lib)<br>
8、高级 ==&gt; 目标文件扩展名 ==&gt; .lib<br>
9、VC++ 包含目录：<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include&#92;opencv<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;include&#92;opencv2<br>
D:&#92;Tools&#92;boost_1_83_0

10、VC++ 库目录：<br>
D:&#92;Tools&#92;opencv3.4.1&#92;build&#92;x64&#92;vc15&#92;lib<br>
D:&#92;Tools&#92;boost_1_83_0&#92;stage&#92;lib<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/25.png)

11、C/C++ 常规=&gt;附加包含目录：<br>
D:&#92;winReconstruction&#92;Thirdparty&#92;DBoW2<br>
D:&#92;winReconstruction&#92;Thirdparty&#92;g2o<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/26.png)<br>
12、C/C++ ==&gt; 预处理器 ==&gt; 预处理器定义 ==&gt;<br>
WINDOWS<br>
COMPILEDWITHC11<br>
![在这里插入图片描述](./assets/orb-slam2-windows-build/27.png)<br>
13、C/C++ ==&gt; 代码生成 ==&gt; 运行库 ==&gt; 多线程 (/MT)<br>
14、右键的ORB_SLAM2 ==&gt; 生成<br>
在build&#92;Release下出现ORB_SLAM2.lib

至此得到了静态编译得到的ORB_SLAM2.lib。
