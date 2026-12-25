# 100M Sprint · 百米征途

Run a 100 m race with alternating taps and build a career across six stages.

从社区跑道开始，靠交替落脚和起跑节奏走过六站生涯。

**[Open in browser · 在线体验](https://huggingface.co/spaces/shengtenghou4/sprint-100)** · [Offline ZIP · 离线包](https://github.com/shengtenghou4-star/sprint-100/releases/download/v1.0.0-rc.1/sprint-100-v1.0.0-rc.1.zip) · [Report an issue](https://github.com/shengtenghou4-star/sprint-100/issues)

Alternate left and right after the starting signal. Six stages, practice mode, local progress and a JSON race history. The story and some race prompts are in Chinese.

Download the ZIP, extract it and open index.html. Usage counters are off by default and stay in this browser when enabled.

![100M Sprint](preview.jpg)

## 快速开始

解压后直接打开 index.html。建议使用近期桌面版 Edge 或 Chrome，主功能可断网使用。

选择生涯模式，进入跑道，待发令后交替按 A、D 或左右方向键，触屏可点两脚。练习成绩独立记录。可全屏游玩、查生涯档案、导出已有成绩。音效默认关闭。

## 范围和限制

浏览器本地保存生涯和音效开关。成绩导出用于查看，不是可导回的存档。引导与主要入口提供 11 种语言，剧情、赛场名和部分比赛提示保留中文。

## 数据与统计

可用简体中文、繁體中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский 和 العربية 切换主要界面。浏览器记住语言选择。清除站点数据或移动本地页面可能导致本机记录不可用。

右上角的使用统计默认关闭。开启后按 UTC 日累计打开、主要操作和业务导出次数，下次读取时只保留最近 30 个 UTC 日。导出的统计 JSON 只含产品、格式版本、三项累计值。无设备标识和后台上报。停用统计会删除计数，保留独立的业务数据。

## Build · 构建

The Git repository stores source files. The release ZIP also contains the built page. Run `python build.py` with Python 3.10+ to rebuild the standalone index.html from the sources. Edit ui.js, common.js, style.css or locale.txt before rebuilding.

## License · 许可

[MIT](LICENSE) · v1.0.0-rc.1 · Pre-release / 发布候选版
