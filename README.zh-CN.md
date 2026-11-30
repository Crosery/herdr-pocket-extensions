# Herdr Pocket 官方主题商店

[Herdr Pocket](https://github.com/Crosery/herdr-pocket) 官方主题商店仓库与标准化主题包规范（Schema v1）。

[English README](./README.md) · [二次开发与自建源指南](./docs/THEME_AUTHORING.md) · [主题包 Schema v1](./schema/theme-pack.v1.schema.json)

## 官方主题商店源地址

Herdr Pocket 客户端默认订阅以下主题源（中国大陆网络自动支持镜像回退）：

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-themes/main/registry.json
```

## 内置精选主题（全系支持浅色 + 深色 + 终端配色联动）

| 标识 | 名称 | 模式 | 风格简介 |
| --- | --- | --- | --- |
| `blush-pink` | 樱粉默认（Blush Pink） | 浅色 / 深色 | Herdr Pocket 原生暖粉设计语言 |
| `minimal-white` | 极简纯白（Minimal White） | 浅色 / 深色 | 干净克制的纯白纸面与中性冷灰极简风 |
| `obsidian-slate` | 静谧暗灰（Obsidian Slate） | 浅色 / 深色 | 无色偏中性石墨深色与素雅雾灰浅色 |
| `catppuccin` | Catppuccin | Latte 浅色 / Mocha 深色 | 经典柔和马卡龙开发配色 |
| `tokyo-night` | Tokyo Night | Day 浅色 / Night 深色 | 东京夜色深靛蓝与清透冷白 |
| `nord` | Nord | Snow Storm / Polar Night | 北欧极地冷蓝低疲劳配色 |
| `rose-pine` | Rosé Pine | Dawn 浅色 / Main 深色 | 松木、柔雾与暖金诗意配色 |
| `github-clean` | GitHub Clean | 浅色 / 深色 | Primer 风格高清晰度工程配色 |
| `dracula` | Dracula | Alucard 浅色 / Dracula 深色 | 高辨识度暗紫经典配色 |
| `solarized` | Solarized | 浅色 / 深色 | 经典低眩光暖米与深青配色 |
| `gruvbox` | Gruvbox | 浅色 / 深色 | 复古暖调大地色系 |
| `everforest` | Everforest | 浅色 / 深色 | 护眼柔和森林绿系 |

## 二次开发与自定义源

```bash
npm run new -- my-theme
# 编辑 themes/my-theme/theme.json
npm run build:registry
npm run validate
```

详细规范与自建商店源接入方法见 [docs/THEME_AUTHORING.md](./docs/THEME_AUTHORING.md)。
