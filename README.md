# 冬夜星芒 · 圣诞祝福生成器

**Winter Nocturne**　·　灵犀　·　[MIT](LICENSE)

把一个名字写进圣诞树亮起的最后几秒。打开 `index.html`，写下想说的话，预览后就能把带音乐的 15 秒 MP4 发给朋友。

![星环聚合、粒子成树、星顶点亮与祝福浮现的无声动图](assets/overview.gif)

*上面是无声缩略动图。打开网页点击「预览」，可以听到完整配乐。*

[快速开始](#start) · [音乐与运镜](#cues) · [二次开发](#dev) · [常见问题](#faq) · [更新日志](CHANGELOG.md)

<a id="start"></a>
## 快速开始

1. 下载仓库压缩包并解压，用电脑上的 **Chrome 或 Edge** 打开根目录的 [index.html](index.html)。也可以只复制这一个文件离线使用。
2. 填写收信人的名字或昵称，最多 12 个字，也可留空。祝福语最多 36 个字，含换行，最多输入 4 行。
3. 左侧会先显示片尾排版。点击「预览」从头播放，拖动进度条可以单独看某个时刻。
4. 点击「导出 MP4」，保持页面打开。下载完成后，把视频发给对方。

![电脑端祝福编辑界面](assets/studio.webp)

**发给朋友的是导出的 MP4。** 网页不会把你填写的姓名和祝福写回 HTML，刷新后会恢复通用示例。音乐开关只影响试听，导出始终带音乐。导出途中可以取消，完成后可点「再次保存」。

| 选择 | 适合场景 |
| --- | --- |
| 仓库根目录的 `index.html` | 约 24 MB，内嵌压缩片源，方便快速体验和静态部署 |
| 完整画质版的 `index.html` | 约 193 MB，内嵌原始高码率片源，适合保留星光和烟花细节。也可以从源码构建 |

两版都输出 **1920 × 1080、60 fps、15 秒**，含 H.264 视频与 48 kHz 双声道 AAC 音轨。编码速度和文件大小取决于设备。为避免覆盖，建议将两个版本放在不同文件夹。

<a id="cues"></a>
## 音乐与运镜

影片采用 120 BPM 的原创合成配乐，每拍 30 帧。运镜追随粒子生长，镜头到达树顶时音乐渐弱，重拍落下后再揭开全景。

| 时间 | 画面与声音 |
| --- | --- |
| 0–2.5 秒 | 星环向中央合拢，第一记低鼓落下，镜头贴近树根 |
| 2.5–6.5 秒 | 弦乐和分解和弦进入，镜头沿枝叶螺旋上行 |
| 6.5–8 秒 | 镜头减速，金色五角星开始发光 |
| 8–10 秒 | 第 480 帧起星爆，镜头拉远，第一组烟花出现 |
| 10–15 秒 | 姓名和祝福逐行浮现，最后一个和弦随画面淡出 |

![带祝福的实际导出画面](assets/greeting.webp)

<details>
<summary>查看窄屏布局</summary>

<img src="assets/mobile.webp" alt="窄屏时播放器和祝福输入区上下排列" width="340">

窄屏布局用于查看和编辑，建议在桌面浏览器完成导出。
</details>

<a id="dev"></a>
## 二次开发

网页使用原生 JavaScript、Canvas 2D 和 WebCodecs。WebGL2 粒子场景已提前渲染成影片。导出时浏览器按帧解码，绘制文字并重新编码画面，直接复制 AAC 数据与时间信息，再封装成 MP4。页面控件不会录进去。

| 文件 | 修改内容 |
| --- | --- |
| [src/studio.html](src/studio.html) · [src/style.css](src/style.css) | 网页结构、按钮、默认文案和响应式样式 |
| [src/app.js](src/app.js) | 播放、输入框、导出进度、取消和下载 |
| [src/letter.js](src/letter.js) | 祝福排版、断行、渐显和扫光 |
| [src/movie.js](src/movie.js) | WebCodecs 逐帧合成与 MP4 封装 |
| [film/scene.html](film/scene.html) | WebGL2 粒子、材质、灯光及 `getCamera(t)` 运镜 |
| [film/score.py](film/score.py) | 合成音色、旋律、和声、重拍和混响 |
| [tools/](tools/) · [tests/](tests/) | 构建、导出校验和浏览器测试 |

### 只改文字或界面

安装 Python 3.10+，确保可在终端运行 FFmpeg 和 FFprobe。在仓库根目录执行以下命令。Windows 也可以用 `py` 代替 `python`。

```sh
python tools/build.py
```

脚本读取根目录 `index.html` 内的影片，用当前 `src/` 生成 **build/index.html**，不覆盖原文件。不要直接编辑包含大段 Base64 的成品。要更新静态网站，先检查构建结果，再用新文件替换站点入口。

### 从场景和乐谱生成完整版

还需要 Node.js 20+、可用的 Chrome 或 Edge、WebGL2，以及带 libx264 和 AAC 编码器的 FFmpeg。建议在独立 Python 环境中执行。浏览器在非标准位置时，把环境变量 `CHROME_PATH` 设为可执行文件的完整路径。

```sh
python -m pip install -r requirements.txt
python film/score.py
node tools/render.cjs
python tools/build.py --master
```

以上步骤生成 `build/nocturne.wav`、`build/silent.mp4`、`build/film.mp4` 和完整画质的 `build/index.html`。渲染脚本使用临时浏览器配置和仅监听本机的随机端口，向 FFmpeg 发送 900 帧。重复构建会更新同名产物。

如需生成适合仓库的压缩片源版，在生成母片后运行以下命令。建议先保留上一份完整画质 HTML。

```sh
python tools/build.py --video build/film.mp4 --compact
```

`--video` 适用于本项目生成的母片。时长、帧率、音视频轨道顺序和时基都参与封装计算，不支持任意 MP4 直接替换。单独打开 `film/scene.html` 会停在第 0 帧。可以在浏览器控制台运行 `window.render(8.25)` 检查指定时刻。

### 验证导出

可选自动化测试需要 Playwright 和已安装的 Chrome。测试会在断网状态下打开页面，编辑示例文案、试听、取消并再次导出。文件写入 `build/test/`。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
node tests/smoke.cjs
python tools/audit.py build/test/chrome.mp4
```

将环境变量 `BROWSER` 设为 `msedge` 时，输出为 `build/test/msedge.mp4`。也可以直接将从根目录网页手动导出的 MP4 路径传给校验脚本。校验会完整解码，并检查帧时间戳和音轨是否匹配。

<a id="faq"></a>
## 常见问题

**为什么打开网页时已经接近片尾？** 打开时显示第 13.35 秒的构图，方便直接查看祝福。点击预览或导出都会从头开始。

**导出按钮无法正常使用怎么办？** 在本机用桌面 Chrome 或 Edge 打开完整的 HTML。在线部署时使用 HTTPS，避免平台内嵌的文件预览器。设备需要支持 WebCodecs 与 H.264 编解码，内存紧张时可关闭其他大型标签页后重试。

**文字或音乐会被上传吗？** 生成器不调用远端服务，不使用统计脚本，不把输入写入浏览器存储。使用系统字体，换设备时中文字体和换行可能略有差异。

## 后续更新与关注

欢迎在项目中提交反馈，说明所用浏览器、操作系统和复现步骤。请勿在公开反馈中提交私人祝福内容。

- 抖音　28646357799  小红书　95131196802

- 代码原创大佬抖音75941145038 

## 开源协议

项目代码采用 [MIT License](LICENSE)。场景、配乐、展示素材与工具说明见 [来源及许可声明](THIRD_PARTY_NOTICES.md)。

