# DroidBoy

**Open-source Mac ⇄ Android file transfer that actually works — because it uses ADB, not MTP.**

macOS has no built-in MTP support, and the MTP-based tools are a lottery:
Google's Android File Transfer is discontinued, and OpenMTP fails outright on
some devices (it cannot read subfolders on the Hisense A9, in either of its
MTP engines). DroidBoy takes a different route: it talks to the phone over
**ADB (Android Debug Bridge)**, Google's official developer channel. If
`adb` can see your phone, DroidBoy can move files — no MTP quirks, no
4 GB limit, no per-device surprises.

## About the name

DroidBoy is a tongue-in-cheek nod to Joy Boy — and honestly, a questionable
one: Joy Boy is a legendary liberator, this tool just moves files between a
Mac and an Android phone. The straw-hat robot in the icon is our mascot, not
an endorsement or affiliation with any manga, anime, or character. "Boy" here
is the mascot's name, the way Game Boy was a console's name — nothing more.

名字是对「乔伊波伊」的玩笑式致意——说实话有点牵强：乔伊波伊是解放的
传说，这个工具只是搬文件。图标里的草帽机器人是我们的吉祥物，与任何
漫画、动画或角色没有关联或背书关系；「Boy」只是吉祥物的名字，如同
Game Boy 是一台游戏机的名字，仅此而已。

**防杠声明**：本项目的名字与吉祥物仅为玩笑式致意，不构成对任何作品、
角色或性别议题的立场表达；工具本身面向所有人，功能与名字无关。关于
名字的讨论到此为止，issue 区请聊功能和 bug。不同意这个名字的朋友，
fork 改名完全自由（MIT 许可），改完记得把吉祥物也换掉，免得名实不符。

*Anti-argument disclaimer: the name and mascot are a playful homage, not a
statement on any work, character, or gender topic. The tool is for everyone;
its function has nothing to do with its name. Name debates end here — issues
are for features and bugs. If you dislike the name, fork and rename freely
(MIT); please swap the mascot too, so the name matches the face.*

## Features

- Dual-pane file browser: Mac on the left, Android storage on the right
- Upload / download files and folders (`adb push` / `adb pull`, timestamps preserved)
- Drag-and-drop: from Finder onto the phone pane, or between panes
- Overwrite confirmation with per-file skip option
- Delete, new folder, rename on both sides
- Sort by name / size / modified date; folders first; human-readable sizes
- Device detection with clear guidance for "no device", "unauthorized", "offline"
- **Bundled adb** (official Android SDK Platform-Tools 37.0.3) — nothing to install;
  a custom adb path can be set in Settings
- Chinese / English UI toggle; follows macOS light/dark mode
- **Fully local**: no accounts, no telemetry, no network calls. The only
  processes spawned are `adb` commands against your own phone.

## Requirements

- macOS 11.5 or later (Apple Silicon build provided; the bundled adb is universal)
- An Android phone with **USB debugging** enabled:
  Settings → About phone → tap "Build number" 7 times → Developer options →
  turn on "USB debugging". On first connection, allow the RSA prompt on the phone.

## Install

1. Download the latest `DroidBoy-vX.Y.Z-mac-arm64.zip` from Releases and unzip it.
2. Drag **DroidBoy.app** to your Applications folder.
3. First launch: right-click the app → **Open** → **Open**.
   DroidBoy is ad-hoc signed (no paid Apple Developer ID), so macOS asks
   once. If you instead see a dialog saying the app "is damaged", that is
   macOS quarantine being dramatic about unsigned downloads — remove the
   quarantine flag and open again:

   ```
   xattr -dr com.apple.quarantine /Applications/DroidBoy.app
   ```

   The full source is in this repo; you can also build it yourself
   (`npm ci && npm run dist`) and skip the download entirely.

## Usage

1. Connect the phone by USB and unlock it.
2. Click **Refresh** if the device does not appear; pick it in the device menu.
3. Left pane starts at `~/Downloads`, right pane at `/sdcard`.
   Double-click folders to navigate; use ↑ or type a path to jump.
4. Select files (⌘-click / ⇧-click for multiple), then **Upload** / **Download**,
   or drag between panes / from Finder.
5. Watch the transfer log at the bottom; failures are reported per file.

## How it works

- Device list: `adb devices -l`
- Remote listing: `adb shell ls -la -- '<dir>'`, parsed by a tested parser that
  handles spaces, Chinese filenames, symlinks, and both toybox
  (`2026-12-13 22:59`) and busybox (`Dec 13 22:59`) date formats
- Transfers: `adb push -a` / `adb pull -a` (argument arrays only — paths are
  never interpolated into a local shell; remote paths are single-quote escaped
  for the device shell, with round-trip tests against a real shell)
- Delete / mkdir / rename: `adb shell rm -rf`, `mkdir -p`, `mv`

## Development

```sh
npm install
npm run fetch-adb   # download official adb into vendor/adb (not in git)
npm test            # parser + quoting unit tests (plain Node, no device needed)
npm start           # run the app (macOS)
npm run dist        # build the arm64 zip (fetches adb automatically)
```

### Testing status

The parsing and quoting layers are unit-tested (`test/`, 28 checks). v1.0.0
was built natively on macOS (arm64) and verified against a real Hisense A9
(HLTE556N): device detection, root and subfolder listing, upload, download,
mkdir, rename and delete all pass on hardware (see `TEST-CHECKLIST.md`).
The three manual UI checks (overwrite dialog, Finder drag-and-drop, USB
replug recovery) also pass — 10/10 on the acceptance checklist. Known v1
limitations:

- Progress percentage is shown when adb emits it; otherwise an indeterminate
  bar with elapsed time (adb only prints percentages on a TTY).
- Folder overwrite merges contents rather than replacing the folder.
- One device at a time (pick from the device menu).
- Symlinks to directories can be opened; broken links report a read error.

## License

MIT — see `LICENSE`. The bundled `adb` binary is Google's unmodified Android
SDK Platform-Tools binary under the Apache License 2.0; its NOTICE is in
`vendor/adb/NOTICE.txt`.

---

## 中文说明

DroidBoy 是一个开源的 Mac ⇄ 安卓文件传输工具，走 **ADB** 通道而不是
MTP。MTP 在 macOS 上先天缺席，现有工具兼容性参差（例如 OpenMTP 在海信
A9 上两种引擎都读不了子文件夹）；ADB 是 Google 官方通道，`adb` 能看到的
手机它就能传。

- 双栏浏览、拖拽上传下载、覆盖确认、删除/新建/重命名、按名称/大小/日期排序
- 内置官方 adb，开箱即用；设置里可改用自己的 adb 路径
- 中英文界面切换，跟随系统深浅色；纯本地运行，无账号、无遥测、无网络请求
- 使用前请在手机上开启「USB 调试」，首次连接时在手机上点「允许」
- 首次打开未签名应用：右键点应用 →「打开」→「打开」；
  若仍被拦：`xattr -dr com.apple.quarantine /Applications/DroidBoy.app`
- 实机验收步骤见 `TEST-CHECKLIST.md`
