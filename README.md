# 昊好读 · 小学语文课件制作

**简体中文** · [English](README.en.md)

搜一篇课文，选好这节课的重点，就能得到一份带插画、课堂问题和教师备注的短课件。老师可以直接放映，也可以导出 **可编辑的 PowerPoint 文件**。免费使用，无需注册或配置 AI。

**[打开网页版试用](https://haunted-pickle-orbit.github.io/easy-ppt/)** · [下载离线单文件](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu.html) · [Windows 安装包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Setup.exe) · [安卓安装包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Android.apk) · [图文说明 PDF](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Guide.pdf)

网页版为简体中文，首次打开需加载约 15 MB 的页面和内置插画。如果教室里没有网络，请提前下载离线单文件或装好应用。备课、放映和导出都能离线完成。

## 跟着做一份《荷花》课件

1. 点 **直接搜索课文**，输入“荷花”，选三年级下册第一单元的《荷花》。
2. 看看推荐的教学目标和荷塘插画，点 **下一步，选页数**，再点 **生成 5 页课件**。手机版会多一步模板确认。
3. 选第 2 页，把标题改成“看一看荷花的样子”。点 **放映** 看看效果，退出后点 **导出 PPT**，得到 `荷花.pptx`。

![14 秒实操演示，搜索《荷花》，生成五页课件，修改第二页标题，放映并导出 PPTX](docs/showcase/lotus.gif)

[《荷花》编辑界面大图](docs/showcase/lotus-editor.png) · [Windows 桌面版截图](docs/img/desktop.png) · [安卓版截图（模拟器）](docs/img/phone-editor.png) · [本版验收记录](docs/verification.md)

**要换设备接着备课？** 点“保存草稿”，把 `.haodu` 文件传到另一台设备，再点“导入课件”。自动保存只留在当前设备的应用或浏览器中。

## 选一个适合自己的版本

| 使用场景 | 下载与打开方式 |
| --- | --- |
| 想放在 U 盘里带去教室 | [离线网页 Haodu.html](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu.html) 下载后用 Edge 或 Chrome 打开。 |
| 平时在 Windows 10 或 11 电脑上备课 | [Windows 安装包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Setup.exe) 双击后点“立即安装”，再点“开始备课”。安装包尚未数字签名，首次使用可能需要联网安装 WebView2。 |
| 电脑已有 WebView2，希望免安装 | [电脑免安装压缩包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-offline.zip) 全部解压后双击“昊好读.exe”，请把同一文件夹里的文件放在一起。 |
| 在安卓手机上备课 | [安卓安装包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Android.apk) 适用于 Android 8.0 及以上，需较新的系统 WebView。微信内无法下载时，用右上角菜单在系统浏览器打开。 |

[全部发布版本](https://github.com/haunted-pickle-orbit/easy-ppt/releases) · [安装、更新与卸载](installer/README.md) · [手机使用说明](android/README.md) · [图文说明源文件](docs/guide.html)

手机上可以从底部进入首页、我的课件、素材库和设置。语音填写可用输入法上的麦克风。点“分享”后，在系统面板里选接收应用和接收人，再确认发送。手机和电脑各自独立运行，无需共享局域网。

## 用自己的课文备课

1. 依次选年级、上下册、单元和课文。知道课名时，点“直接搜索课文”，例如输入“荷花”。如果版本不同，可在选课文时手动填写课名。
2. 核对推荐的教学目标、课堂问题和插画风格。想让学生读一段原文，可在“补充课文片段或课堂材料”里粘贴。推荐 4、5 或 6 页，默认 5 页。可自定 1 至 80 页，短于 4 页时依次取前几页，超过 6 页时在总结前补空白页。
3. 点左边的缩略图切换页面。在编辑栏修改文字和教师备注。把本机音频、视频或图片拖到预览的左边、右边或下方，文字会自动避让。也可以先选位置，再点素材栏选择文件。
4. 点击“放映”，用方向键翻页，Esc 退出。用“导出 PPT”生成可编辑的 .pptx。要保留完整的编辑状态，请另存 .haodu 草稿，下次从“导入课件”打开。

## 自由编辑

默认进入简单模式。点击“自由编辑”可增加文字、图片、音视频和形状，通过图层调整前后关系、锁定、复制和删除。支持 32 步操作历史，连续输入会合并。可改字体、行距、字号、字色、对齐与粗细，在画面中拖动、缩放。辅助线帮助对齐，电脑按住 Alt 可临时关闭吸附。点击文字可进入页面设计，单独换背景、布局或插画。重叠提醒根据边界框估计，仍请预览每页。

提供 33 套模板，可在“模板”里点星号收藏，或把当前作品“存为模板”。支持从 .haodu 和 .pptx 导入。应用自制模板会沿用版式、形状与素材，保留新课内容，已有的本页媒体优先。课件较长时循环使用模板页。插入图片或视频后会优先采用图文布局。每次使用外部文件后请先检查内容、字号和位置。

## 素材与任务库

首页打开“素材与任务库”，按年级、课名、问题或任务类型找课文。选定课文后可以直接挑选想用的课堂任务。也可从插画反查关联课文。任务依据教材目录、教学问题和已整理的课例设计，包含在多课复用的通用练习。13 篇文言文可分别练习朗读、释义、找依据和复述，古诗词另设分类。

在“主题”步骤或编辑器的“页面设计”中，可以组合 54 张主体插画和 30 种环境与主题（含素笺留白）。主体分为 18 种动物、18 种植物、9 张人物图、7 张日月天气图和 2 张山水舟船图。人物为示意形象。《小马过河》使用小马与河岸，比较身高时会加入老牛、松鼠。《表里的生物》用怀表和齿轮引导观察。《荷花》使用白荷花和荷塘。自填课题按课名线索匹配，拿不准的地方留给老师选择。

每页可单独换插画、版式和字体。“添加同伴”可以让同一页出现最多三个主体，大小关系仅作示意。选“组合应用到全部页”可以统一整套课件。文字框可拖动、缩放、增加或删除。视频和大图优先使用图文排版，背景插画暂时隐藏。导出的 PPTX 中主体是独立图片，能单独移动。外部软件调整的坐标不会同步到昊好读的设计记录。

## 节日与班会

首页有 9 套活动流程。元旦和春节晚会各两套，另有中秋、国庆、小学生宣誓、党史资料共读和致敬军人。可填班级、节目单、学校确认的宣誓原文或已核对的事迹材料。材料过长时会提示，请检查投影内容和教师备注。

## 本机自动保存

点“我的课件”→“存入本机”可保存多份副本。页面上方显示“已自动保存”后，从同一设备、同一应用或浏览器、原入口重新打开，可继续上次选课或编辑，包括当前页、修改、排版和素材。自动保存只保留最近一次进度，不覆盖另存的本机副本。重新生成或导入另一份课件前，请先点“保存草稿”备份。清理浏览器数据、无痕模式、空间不足、更换浏览器或移动文件可能影响恢复。共用电脑上可点击顶部的保存状态，清除本机进度和缓存素材。

## 教材与课堂设计

[教材目录及逐册来源](data/README.md)覆盖统编小学语文六三制 12 册、94 个单元、366 个主要学习条目，组合课可分篇选择。四至六年级下册参考旧版。语文园地、习作等栏目未全部收录。请核对手边教材，尤其是调整过册次的同名课文。

- 知识图谱按年级、册次、单元、篇目、课型、问题、目标和风格建立联系。点“查看选课依据”可查看路径、目录来源、教学设计类型和相近课文。
- 366 项各有原创两步活动和重难点建议，另有针对性多页设计与按年级、课型组合的通用练习。原作署名和认读示例只收录有依据的部分，缺项可在“查看选课依据”里自行补充，修改仅留在本设备。详见[逐课核查记录](data/核查记录.md)。教学建议不能作为课文原文或标准答案。
- 朗读材料从老师粘贴的片段中选取。核对节选、提问和难度后再上课。课件由本机内置的教学规则生成，无需本地模型或云端 AI，没有生成次数限制。打开在线版、查看外部资料、手动检查更新与下载新版本需要联网。

## 文件范围

- 支持本地 MP4（推荐 H.264）、MP3、WAV、M4A、PNG、JPEG、GIF。每页最多 12 个素材，可调整位置或删除。单个不超过 60 MB，草稿素材合计不超过 90 MB。素材会嵌入导出文件。不同教室电脑的解码能力有差别，请先试播。
- 外部 .pptx 尽量提取文字、教师备注、文字框位置与常用样式、图片位置和音视频，每页至多 12 个素材。不会完整还原母版、复杂图表、动画或外链媒体。文件上限 100 MB，最多处理前 80 页。旧版 .ppt 请先另存为 .pptx。
- 草稿和导出的 PPT 可能包含老师补充的材料、备注和媒体。文件只保存在本机，请按需分享。

## 反馈问题

如果课文册次有出入，或导出的页面在教室里显示不对，欢迎[提交问题](https://github.com/haunted-pickle-orbit/easy-ppt/issues)。请写明课名、年级册次、所用版本和操作步骤。截图前请遮住学生姓名、人像和其他个人信息。

## 从源码构建

生成单文件只需 Node.js 18 或更高版本，不需要安装依赖。

```sh
node build.mjs
node tests/lessons.cjs
node tests/events.cjs
node tests/tasks.cjs
node tests/knowledge.cjs
```

打开生成的“昊好读.html”即可使用。完整的两端打包步骤见 [Windows 构建说明](installer/README.md) 和 [Android 构建说明](android/README.md)。请使用自己的私有发布密钥，密钥和密码文件不要放在仓库中。开发者可以在浏览器中打开 [PPTX 往返测试](tests/powerpoint.html)。若本机已有 Playwright 和 Edge，运行 `node tests/workflow.cjs` 验证断网选课、编辑与排版。可在命令后加输出目录保存截图及《荷花》五页样例。测试用例只使用模拟素材。

- [教材目录](data/textbooks.js)与[知识关系](src/graph.js)
- [教学活动规则](src/lesson.js)、[任务库](src/tasks.js)、[课文配图](src/subjects.js)、[主体和环境](src/library.js)、[页面布局](src/scene.js)与[自动保存](src/recovery.js)
- [PPTX 读写](src/powerpoint.js)与[本地素材](src/io.js)

可用 Playwright 和 Edge 分别运行 `node tests/design.cjs`、`node tests/library.cjs`、`node tests/shelf.cjs` 和 `node tests/autosave.cjs` 验证编辑、插画组合、任务选择、文件回读和重启恢复。

新增测试可执行 `node tests/external.cjs`、`node tests/knowledge.cjs --browser` 和 `node tests/upgrade.cjs <输出目录> <短音频.wav> <短视频.mp4>`。最后一项需自备普通 PCM 音频与 H.264 视频，会在隔离的离线浏览器里检查跨屏幕交互、媒体和导出。

离线包包含 [JSZip 3.10.1](https://github.com/Stuk/jszip)（[MIT 许可](vendor/JSZip-LICENSE.md)）和 [Lucide](https://github.com/lucide-icons/lucide) 图标子集（[许可说明](vendor/Lucide-LICENSE.txt)）。水彩插画由图像生成工具制作。
