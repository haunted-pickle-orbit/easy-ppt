# 昊好读

给小学语文老师的离线课件工具。选一篇课文，做一份 4 至 6 页的短课件。无需安装、注册、联网或配置 AI，导出的 PowerPoint 文件可以继续编辑。

[下载昊好读（单文件）](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu.html) · [下载压缩包](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-offline.zip) · [查看发布版本](https://github.com/haunted-pickle-orbit/easy-ppt/releases)

## 第一次使用

1. 在电脑上下载单文件，双击用 Edge 或 Chrome 打开。压缩包内的文件名为“昊好读.html”，请先解压。
2. 依次选年级、上下册、单元和课文。知道课名时，点“直接搜索课文”，例如输入“荷花”。如果版本不同，可在选课文时手动填写课名。
3. 核对推荐的教学目标、课堂问题和插画风格。想让学生读一段原文，可在“补充课文片段或课堂材料”里粘贴。选 4、5 或 6 页，默认 5 页。
4. 点左边的缩略图切换页面。在编辑栏修改文字和教师备注。把本机音频、视频或图片拖到预览的左边、右边或下方，文字会自动避让。也可以先选位置，再点素材栏选择文件。
5. 点击“放映”，用方向键翻页，Esc 退出。用“导出 PPT”生成可编辑的 .pptx。要保留完整的编辑状态，请另存 .haodu 草稿，下次从“导入课件”打开。

## 教材与课堂设计

[教材目录及逐册来源](data/README.md)覆盖统编小学语文六三制 12 册、94 个单元、366 个主要学习条目，组合课可分篇选择。四至六年级下册参考旧版。语文园地、习作等栏目未全部收录。请核对手边教材，尤其是调整过册次的同名课文。

- 知识图谱按年级、册次、单元、篇目、课型、问题、目标和风格建立联系。点“查看选课依据”可查看路径、目录来源、教学设计类型和相近课文。
- 45 个条目配有专门设计的活动，其余由年级、课型和每篇的教学问题组合练习。系统使用本地规则与精确课题匹配，未接入生成式模型。插画为主题装饰，教学建议不代表教材原文或标准答案。
- 朗读材料从老师粘贴的片段中选取。核对节选、提问和难度后再上课。无本地模型、云端服务或使用额度。只有主动打开资料来源链接才需要联网。

## 文件范围

- 支持本地 MP4（推荐 H.264）、MP3、WAV、M4A、PNG、JPEG、GIF。每页一个素材，可换位置、替换或删除。单个不超过 60 MB，草稿素材合计不超过 90 MB。素材会嵌入导出文件。不同教室电脑的解码能力有差别，请先试播。
- 外部 .pptx 导入后重新排版，提取文字、教师备注和每页至多一份素材，优先音视频。不会完整还原母版、复杂图表、动画或外链媒体。文件上限 100 MB，最多处理前 80 页。旧版 .ppt 请先另存为 .pptx。
- 草稿和导出的 PPT 可能包含老师补充的材料、备注和媒体。文件只保存在本机，请按需分享。刷新或关闭窗口前请先保存草稿。

## 从源码构建

生成单文件只需 Node.js 18 或更高版本，不需要安装依赖。

```sh
node build.mjs
node tests/lessons.cjs
```

打开生成的“昊好读.html”即可使用。开发者可以在浏览器中打开 [PPTX 往返测试](tests/powerpoint.html)。若本机已有 Playwright 和 Edge，运行 `node tests/workflow.cjs` 验证断网选课、编辑与排版。可在命令后加输出目录保存截图及《荷花》五页样例。测试用例只使用模拟素材。

- [教材目录](data/textbooks.js)与[知识关系](src/graph.js)
- [教学活动规则](src/lesson.js)与[页面布局](src/scene.js)
- [PPTX 读写](src/powerpoint.js)与[本地素材](src/io.js)

离线包包含 [JSZip 3.10.1](https://github.com/Stuk/jszip)（[MIT 许可](vendor/JSZip-LICENSE.md)）和 [Lucide](https://github.com/lucide-icons/lucide) 图标子集（[许可说明](vendor/Lucide-LICENSE.txt)）。六套水彩风格插画由图像生成工具制作。
