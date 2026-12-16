# 昊好读 (Haodu) · Slides for primary Chinese lessons

[简体中文](README.md) · **English**

Pick a lesson and a learning goal. Haodu creates a short slide deck with illustrations, discussion prompts and teacher notes. Present it in the app or export an **editable PowerPoint file**. It's free to use and requires no account, AI model or API key.

**[Try the web app](https://haunted-pickle-orbit.github.io/easy-ppt/)** · [Offline HTML file](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu.html) · [Windows installer](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Setup.exe) · [Android APK](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Android.apk) · [Illustrated guide in Chinese](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Guide.pdf)

The interface and lesson content are in **Simplified Chinese**. The web app initially loads about 15 MB, including the built-in artwork. For a classroom without internet access, download the HTML file or install the app in advance. Editing, presenting and exporting all work offline.

## Make five slides for 《荷花》 (Lotus)

1. Click **直接搜索课文** (search by title), paste `荷花` and pick 《荷花》 from Grade 3, second volume, Unit 1.
2. Review the suggested goals and pond illustration. Click **下一步，选页数** (choose slide count), then **生成 5 页课件** (create five slides). On mobile, confirm a template as well.
3. Select slide 2 and change the title to `看一看荷花的样子`. Click **放映** to present. On a computer, use the arrow keys to navigate and Esc to exit. Click **导出 PPT** to download `荷花.pptx`.

![14-second walkthrough of the Chinese interface showing lesson search, five-slide generation, a title edit, presentation and PowerPoint export](docs/showcase/lotus.gif)

[Full-size editor screenshot](docs/showcase/lotus-editor.png) · [Windows desktop](docs/img/desktop.png) · [Android emulator](docs/img/phone-editor.png) · [Verification notes in Chinese](docs/verification.md)

**Switching devices?** Choose **保存草稿** (save draft), transfer the `.haodu` file and open it with **导入课件** (import). Autosaves stay in the app or browser on the original device.

## Choose a download

| Where you'll use it | How to start |
| --- | --- |
| A classroom computer or USB drive | Download [Haodu.html](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu.html) and open it in Edge or Chrome. |
| Windows 10 or 11 | Run the [Windows installer](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Setup.exe), click **立即安装** and then **开始备课**. The installer is unsigned. Installing WebView2 on first launch may require a connection. |
| A Windows PC with WebView2 already installed | Extract the entire [portable ZIP](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-offline.zip) and run `昊好读.exe`. Keep the extracted files together. |
| Android 8.0 or newer | Install the [Android APK](https://github.com/haunted-pickle-orbit/easy-ppt/releases/latest/download/Haodu-Android.apk). Use a recent Android System WebView. If the download fails in WeChat, open the link in your system browser. |

[All releases](https://github.com/haunted-pickle-orbit/easy-ppt/releases) · [Windows installation and updates](installer/README.md) · [Android guide](android/README.md) · [Illustrated guide source](docs/guide.html)

On Android, voice input comes from your keyboard. The system share sheet shows which installed apps can receive a file. Choose the recipient and confirm before sending. Android testing used an Android 15 emulator. Individual phones and sharing through WeChat or QQ still need verification.

## Plan a lesson

- Browse by grade, volume, unit and title. You can enter a title manually if your edition differs. Check the learning goal, opening question and artwork. Paste any passage you want students to read into **补充课文片段或课堂材料**.
- Start with 4, 5 or 6 slides. The default is 5. A custom count of 1–80 is available. Counts below 4 keep the first slides. Counts above 6 add blank slides before the summary.
- Select a thumbnail to edit text and teacher notes. Drag a local image, video or audio file to the left, right or bottom of the preview and the text moves to make room. On a phone, select a position and use the media picker.
- **素材与任务库** (materials and tasks) lets you search by grade, title, question or task. Find lessons by illustration or choose exercises for a text. Thirteen classical Chinese prose selections include reading, interpretation, evidence and retelling activities. Poetry has a separate category.
- **节日与班会** (events and class meetings) offers nine programs for festivals and school activities. Add your program or school-approved text and check any long passages in the preview and speaker notes.

## Edit the slides

Start in simple mode. In **自由编辑** (free editing) you can add and resize text, shapes and media, change fonts and spacing, and reorder, lock, copy or delete layers. The editor keeps up to 32 history steps and groups consecutive typing. Hold Alt on a computer to suspend snapping. Overlap warnings use bounding boxes, so review each slide before class.

Choose from 33 templates, mark favorites with a star or save a deck as a template. Templates imported from `.haodu` or `.pptx` can reuse layouts, shapes and media with new lesson content. Existing media on the slide takes priority. Template pages repeat for longer decks. Check fonts and positions after import.

Combine 54 subject illustrations with 30 background options, including a blank design. Use **添加同伴** to put up to three subjects on a slide or **组合应用到全部页** to apply a combination throughout. Relative sizes are illustrative. Large images and videos can hide the background art. Exported subjects are separate, movable pictures. Changes to their positions in another editor do not update Haodu's internal design records.

## Curriculum and teaching notes

The [curriculum index and sources](data/README.md) cover 366 entries in 94 units across 12 volumes of the six-year primary Chinese curriculum. Some grouped readings are listed separately. The second volumes of Grades 4–6 use older editions. Coverage of writing and review sections is incomplete. Check your textbook before using a lesson.

Choose **查看选课依据** to inspect sources, related lessons and suggested activities. Each entry includes an original two-step activity and notes on teaching challenges. Some exercises are shared by grade or genre. Author and word examples are partial. Corrections stay on your device. See the [lesson review log](data/核查记录.md).

Teaching prompts are suggestions. Supply reading passages yourself and check the wording and level before class. Built-in rules generate slides locally without a usage quota. Loading the online version, following external references, checking for updates and downloading releases use the internet.

## Save and share safely

**我的课件 → 存入本机** saves separate local copies. Autosave retains only the latest session, including the current slide, layout and materials. Reopen the same file or URL in the same app or browser. Private browsing, storage limits, moving the file and clearing app data can affect recovery. Back up a `.haodu` draft before importing or regenerating a deck. On shared computers, click the save status to clear local progress and cached media.

- **Media** — MP4 (H.264 recommended), MP3, WAV, M4A, PNG, JPEG and GIF. Up to 12 items per slide, 60 MB per item and 90 MB of media per draft. Test playback on the classroom computer.
- **PowerPoint import** — Up to 100 MB and the first 80 slides. The importer reads text, notes, common formatting, positions and up to 12 media items per slide. Masters, complex charts, animations and linked media may be lost. Convert older `.ppt` files to `.pptx` first.
- **Sharing** — Drafts and exports may include teacher notes and embedded media. Check the file before sharing it. If you [report an issue](https://github.com/haunted-pickle-orbit/easy-ppt/issues), include the lesson, textbook edition, app version and steps to reproduce it. Remove student names, faces and personal information from screenshots.

## Build and test

Use Node.js 18 or newer. The standalone build requires no dependency installation.

```sh
node build.mjs
node tests/lessons.cjs
node tests/events.cjs
node tests/tasks.cjs
node tests/knowledge.cjs
```

Open the generated `昊好读.html` file in your browser. See the [Windows](installer/README.md) and [Android](android/README.md) packaging instructions. Keep signing keys and password files outside the repository.

Open the [PPTX round-trip test](tests/powerpoint.html) in a browser. With Playwright and Edge installed, run `node tests/workflow.cjs` to exercise offline lesson selection, editing and layout. An optional output directory saves screenshots and a five-slide 《荷花》 sample.

Additional Playwright tests cover layouts, illustrations, tasks, file import and session recovery. The final command requires an output directory, a short PCM WAV and a short H.264 MP4.

```sh
node tests/design.cjs
node tests/library.cjs
node tests/shelf.cjs
node tests/autosave.cjs
node tests/external.cjs
node tests/knowledge.cjs --browser
node tests/upgrade.cjs ./test-output ./audio.wav ./video.mp4
```

- [Curriculum](data/textbooks.js) and [lesson relationships](src/graph.js)
- [Lesson rules](src/lesson.js), [tasks](src/tasks.js), [illustration matching](src/subjects.js), [art library](src/library.js), [layouts](src/scene.js) and [autosave](src/recovery.js)
- [PPTX reader and writer](src/powerpoint.js) and [local media](src/io.js)

The offline build includes [JSZip 3.10.1](https://github.com/Stuk/jszip) ([MIT](vendor/JSZip-LICENSE.md)) and a subset of [Lucide icons](https://github.com/lucide-icons/lucide) ([license](vendor/Lucide-LICENSE.txt)). The watercolor artwork was created with an image generation tool.
