# 冬夜星芒 · 圣诞祝福工坊

**Winter Nocturne**　·　灵犀　·　v1.1.0　·　[MIT](LICENSE)　·　[更新日志](CHANGELOG.md)

挑一棵圣诞树，写下称呼、祝福和署名，配上喜欢的音乐。浏览器会在本机生成一段 **15 秒、1920 × 1080、60 fps** 的 MP4。

![胡桃夹子主题与祝福编辑面板](assets/guard.jpg)

## 快速开始

1. 下载仓库并解压，用开启硬件加速的桌面 Chrome 或 Edge 打开根目录的 [index.html](index.html)。也可以只带走这一个文件，离线使用。
2. 选择主题。页面先显示第 13.35 秒，便于检查片尾。换主题时会保留已填写的文字。
3. 填写称呼和署名，各最多 12 字。祝福语最多 36 字、4 行。排版可选跟随主题、左侧、底部或隐藏。
4. 使用原曲或选择本地配乐。按空格播放或暂停，按 R 从头播放。拖动进度条可查看任意时刻，也可循环或全屏预览。
5. 点击「导出 MP4」，保持页面打开，等待 900 帧编码完成。可中途取消，完成后可再次保存。

**请把导出的 MP4 发给收信人。** 页面不会把你输入的名字、祝福或本地音乐保存到 HTML，重新打开会恢复示例。

## 十一款主题

下图取自各主题的片尾预览。前两行展示经典主题和不同色调的粒子树，最后一行是两个新增的角色故事。

| 冬夜星芒 | 穹顶星瀑 | 星轨八音盒 |
|:---:|:---:|:---:|
| ![冬夜星芒](assets/themes/Nocturne.jpg) | ![穹顶星瀑 · 幻晶圣诞](assets/themes/CrystalDome.jpg) | ![星轨八音盒 · 浮羽圣诞](assets/themes/FeatherChime.jpg) |

| 星海逆流 | 金蝶入梦 | 鲸游月海 |
|:---:|:---:|:---:|
| ![星海逆流 · 极光圣诞](assets/themes/AuroraTide.jpg) | ![金蝶入梦 · 绯红圣诞](assets/themes/BellGarden.jpg) | ![鲸游月海 · 星潮圣诞](assets/themes/Moonwhale.jpg) |

| 零点星班车 | 星空来信 | 凝时琴雪 |
|:---:|:---:|:---:|
| ![零点星班车 · 圣诞夜行](assets/themes/StarExpress.jpg) | ![星空来信 · 飞越圣诞](assets/themes/SkyPost.jpg) | ![凝时琴雪 · 圣诞协奏曲](assets/themes/StillSonata.jpg) |

| 胡桃夹子 | 仙境茶会 |
|:---:|:---:|
| ![胡桃夹子 · 王冠交响夜](assets/themes/RoyalGuard.jpg) | ![仙境茶会 · 金羽奇遇](assets/themes/WonderGrove.jpg) |


<details>
<summary>查看仙境茶会编辑界面和窄屏排版</summary>

![仙境茶会](assets/grove.jpg)

<img src="assets/phone.jpg" width="330" alt="窄屏祝福工坊">

</details>

## 音乐与导出

- 内置 120 BPM 合成配乐。自选配乐使用开头 15 秒，较短的部分补静音。换歌会沿用原有动画时间轴。试听静音只影响播放。
- 预览需要 WebGL2。多数主题还需要浮点颜色缓冲扩展 `EXT_color_buffer_float`。画面卡顿时可先关闭其他占用显卡的应用。
- MP4 使用 H.264 视频和 48 kHz 双声道 AAC。导出需要 WebCodecs 和 H.264 编码支持。自选配乐另需 AAC 编码支持，遇到兼容问题可切回原曲。
- 免安装单文件可在本机运行。部署到网站时建议使用 HTTPS。手机适合查看和编辑，导出建议使用桌面电脑。

## 从源码构建

使用 Python 3.10 或更高版本。构建仅需标准库，无需下载依赖或渲染视频。

```sh
python tools/build.py
```

用浏览器打开生成的 `build/index.html`。准备提交时，运行 `python tools/build.py --output index.html` 更新仓库根目录入口。

| 文件 | 用途 |
| --- | --- |
| [src/themes.json](src/themes.json) | 主题 ID、简称、全名和祝福入场秒数，数组顺序与画廊一致 |
| [film/scenes](film/scenes) | 每个主题的场景工厂、几何、运镜及着色器。部分 GLSL 独立为同名 .vert 和 .frag |
| [src/studio.html](src/studio.html) · [src/style.css](src/style.css) | 离线页面模板和响应式布局 |
| [src/app.js](src/app.js) | 主题切换、播放器、配乐导入和导出控制 |
| [src/letter.js](src/letter.js) | 祝福排版与逐帧合成 |
| [src/movie.js](src/movie.js) | WebCodecs 编码与 MP4 封装 |
| [film/thumbs](film/thumbs) · [assets](assets) | 页面内嵌缩略图与 README 展示图 |
| [film/score.py](film/score.py) | 内置配乐的合成程序 |

开发时编辑源文件，再构建单文件。场景工厂接收画布并返回按秒绘制的函数。要调整跟随主题的默认排版，查看 `src/app.js` 的 `update()`。若增减主题，请同步检查画廊列数、主题数量文案和测试断言。

需要研究原曲时，可选运行以下命令生成 `build/nocturne.wav`。

```sh
python -m pip install -r requirements.txt
python film/score.py
```

构建默认读取配套的 `film/song.m4a` 和 `film/music.json`。后者包含音频样本位置和 MP4 封装字段，单独替换音频会使索引失效。日常换歌请直接使用界面里的「选择配乐」。

### 局部验证

使用 Node.js 20 或更高版本执行 `node tests/smoke.cjs`，检查入口脚本、11 个主题、缩略图、音频索引和开场修复。设置环境变量 `CHROME_PATH` 指向 Chrome 或 Edge 的可执行文件，运行 `node tests/smoke.cjs --browser` 可额外检查两个角色主题的开场画面和文字布局。测试使用临时浏览器配置，不导出整片。

## 反馈与许可

反馈问题时请注明浏览器、设备、主题和发生时间，避免贴出私人祝福内容。

- 抖音　28646357799
- 小红书　95131196802

项目代码采用 [MIT License](LICENSE)。配乐、预览图和开发工具见[来源及许可声明](THIRD_PARTY_NOTICES.md)。
