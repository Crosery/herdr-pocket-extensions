# Herdr Pocket 官方扩展市场

[Herdr Pocket](https://github.com/Crosery/herdr-pocket) 官方统一扩展仓库，支持在桌面端、H5、鸿蒙 NEXT、Android 与 iOS 客户端内直接浏览、搜索与一键安装 **主题包** 和 **按需功能插件**。

[English README](./README.md) · [二次开发与自建源指南](./docs/THEME_AUTHORING.md) · [主题包 Schema v1](./schema/theme-pack.v1.schema.json) · [插件包 Schema v1](./schema/plugin-pack.v1.schema.json)

## 官方扩展源地址

Herdr Pocket 客户端默认订阅以下统一扩展源（中国大陆网络自动支持镜像竞速回退）：

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-extensions/main/extensions.json
```

同时保留根目录 `registry.json`，向下兼容旧版（`v0.2.67`–`v0.2.69`）主题商店客户端。

## 目录结构

- `themes/<id>/theme.json` + `README.md`：**28 套** 独立目录双模式主题包（含极简纯白、静谧暗灰、樱粉经典、Catppuccin 小猫柔彩/玛奇朵、Gruvbox、Tokyo Night、One Dark、Nord、Dracula、Rosé Pine、Solarized 等，全系严格不修改用户字体）。
- `plugins/<id>/plugin.json` + `README.md`：**13 款** 标准化按需插件包：
  - **核心按需能力插件（零默认重依赖）**：`ai-browser`（AI 浏览器协作）、`xiaoyang-herdr`、`xiaoyang-uniflo`、`xiaoyang-workspace`、`xiaoyang-webfetch`、`xiaoyang-webhooks`
  - **一键通知 Webhook 模板包**：`webhook-feishu-bot`（飞书）、`webhook-dingtalk-bot`（钉钉）、`webhook-bark-ios`（Bark iOS）、`webhook-slack-discord`（Slack / Discord）
  - **对话斜杠指令包**：`prompt-code-reviewer`（代码审查）、`prompt-incident-triage`（线上故障排查）、`prompt-release-notes`（发版与变更日志）
- `extensions.json`：统一扩展市场索引（含 SHA-256 校验值与严格语义化版本号）。

## 本地校验

```bash
npm run build:registry
npm run validate
```
