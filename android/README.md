# 昊好读 Android 安装包

安装发布页的 Android APK 即可运行。应用内置课件编辑器、教材目录和插画，生成、编辑、放映和保存都可以离线完成。支持 Android 8.0 及以上，需较新的 Android System WebView（支持 `<dialog>`、`Object.hasOwn` 和 IndexedDB）。如果启动时提示更新网页组件，请在应用商店更新 Android System WebView 或 Chrome。

## 手机上怎么用

- 点击“导入课件”选择电脑或手机上的 `.haodu`、`.pptx` 文件。部分系统文件管理器会把草稿显示为“二进制文件”，请按文件名确认。导入自制模板同样可以选这两种文件。
- 在素材栏打开系统相册选择图片、视频，或通过系统文件管理器选择图片、音频、视频。多选时同一页最多放 12 个素材。格式和大小仍受编辑器限制。
- “放映”请求横屏全屏，屏幕保持常亮。点击“退出放映”或系统返回键恢复。部分平板、折叠屏或分屏模式由系统控制方向。
- “导出 PPT”和“保存文件”打开系统保存面板，可自行选择文件夹。“分享”交给系统分享面板。微信或 QQ 是否在列表内取决于手机已安装的应用和接收格式。打开面板不表示已经发送。
- 文本框支持系统输入法。键盘有没有语音输入、是否需要联网，取决于输入法。昊好读本身不录音。
- 作品库和自动保存位于应用本机数据区。卸载、清除应用数据或换机前，请把重要草稿另存到手机公共文件夹或电脑。

## 构建环境

使用 Windows、PowerShell 7.2 以上、Node.js 18 以上和 JDK 17。把 `java`、`javac`、`jar`、`keytool` 加入当前终端的 PATH。项目不需要 Gradle、Android Studio IDE 或第三方原生库。

使用 [Android SDK 管理器](https://developer.android.com/tools/sdkmanager) 并按提示阅读和接受适用的 SDK 许可。安装以下正式版组件。若用 Android Studio，可在 SDK Manager 中选择相同版本。

```powershell
sdkmanager.bat "platforms;android-36" "build-tools;36.0.0" "platform-tools"
```

在项目根目录打开 PowerShell 7。下面以本机环境变量 `ANDROID_HOME` 指定 SDK 目录，也可以将 `Sdk` 换成 SDK 的绝对路径。

```powershell
node build.mjs
$build = @{
    Sdk       = $env:ANDROID_HOME
    WorkDir   = Join-Path $env:TEMP 'Haodu-Build'
    KeyDir    = Join-Path $env:LOCALAPPDATA 'Haodu-Signing'
    OutputDir = Join-Path $env:USERPROFILE 'Downloads\Haodu-Release'
}
# 只有首次建立自己独立的签名时执行此行
.\android\build.ps1 @build -InitializeKey
```

后续更新使用**同一 Windows 用户、同一密钥目录**。源文件有改动时先重新生成单文件 HTML，再执行下列命令。

```powershell
node build.mjs
.\android\build.ps1 @build
```

脚本把 `bridge.js` 仅注入临时构建目录的 `assets/index.html`，桌面 HTML 保持独立。构建依次调用 AAPT2、javac、D8、zipalign 和 [apksigner](https://developer.android.com/tools/apksigner)，校验签名和对齐后输出 `昊好读-Android安装版.apk` 及 SHA-256 摘要。每次构建使用新的临时子目录，可在确认完成后自行清理。版本号位于 `AndroidManifest.xml`，升级时递增 `versionCode` 并同步 `versionName` 和网页版本。

## 发布签名与数据

- 新签名使用 3072 位 RSA 密钥和随机密码。`haodu-release.p12` 是私钥容器，`password.dpapi` 使用 Windows 当前用户的 DPAPI 保护。脚本不回显密码，不把私钥放入 APK。
- 签名目录必须在仓库、临时打包内容和发布目录之外。不可提交、分享或上传其中的文件。DPAPI 依赖原 Windows 登录凭据，单独复制密钥目录到另一台机器并不保证可以恢复。长期维护者应按本机密钥管理流程做好受保护的离线恢复备份并验证可用性。
- 重新生成证书签出的 APK 不能直接覆盖另一位发布者的安装包。升级同一已安装版本必须继续使用原有签名。请先导出草稿再处理安装来源冲突。
- 声明的应用权限为联网，仅点击“检查更新”时由原生代码查询该项目的 GitHub 最新发布信息。教材来源及下载页由外部浏览器打开。系统选择器授权所选文件，无需申请全盘存储、相册、摄像头或麦克风权限。分享使用只读临时文件，超过一天的分享缓存会在下次启动时清理。没有后台自动安装更新服务。

## 模拟器验收

可使用 [Android Emulator](https://developer.android.com/studio/run/emulator) 的 Android 15（API 35）AOSP 系统镜像。先启动专用测试模拟器，确认序列号，始终向指定的模拟器安装。

```powershell
$device = 'emulator-5554'  # 换成自己的测试模拟器序列号
adb -s $device install -r (Join-Path $build.OutputDir '昊好读-Android安装版.apk')
adb -s $device shell am start -W -n io.github.haunted_pickle_orbit.haodu/.MainActivity
```

在模拟器内关闭 Wi-Fi 和移动数据，测试选课生成、横竖屏切换、返回、素材插入、保存草稿、PPTX 导出、再次导入和重启恢复。再将导出文件复制到电脑检查。系统分享接收、输入法、投屏和硬件编解码还需要在目标机型及对应应用上复核。
