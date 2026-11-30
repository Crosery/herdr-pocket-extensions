# Herdr Pocket 官方主题商店

[Herdr Pocket](https://github.com/Crosery/herdr-pocket) 官方主题商店仓库与标准化主题包规范（Schema v1）。

[English README](./README.md) · [二次开发与自建源指南](./docs/THEME_AUTHORING.md) · [主题包 Schema v1](./schema/theme-pack.v1.schema.json)

## 官方主题商店源地址

Herdr Pocket 客户端默认订阅以下主题源（中国大陆网络自动支持镜像回退）：

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-themes/main/registry.json
```

## 精选主流主题（28 套独立主题包，全系支持浅色 + 深色 + 终端联动）

每套主题均独立维护在 `themes/<id>/` 文件夹中（包含 `theme.json` 与 `README.md`），且严格只定义配色与圆角，绝不修改用户自定义的界面与终端字体。

| 标识 | 名称 | 模式 | 风格简介 |
| --- | --- | --- | --- |
| `minimal-white` | 极简纯白（Minimal White） | 浅色 / 深色 | 默认主题：纯白纸面与沉稳碳黑极简风 |
| `obsidian-slate` | 静谧暗灰（Obsidian Slate） | 浅色 / 深色 | 无色偏中性石墨深色与素雅雾灰浅色 |
| `blush-pink` | 樱粉经典（Blush Pink） | 浅色 / 深色 | Herdr Pocket 经典暖粉与浅紫设计语言 |
| `github-clean` | GitHub 工程风（GitHub Clean） | 浅色 / 深色 | Primer 风格高清晰度工程配色 |
| `catppuccin` | Catppuccin 小猫柔彩 | Latte 浅色 / Mocha 深色 | 经典小猫柔和马卡龙开发配色 |
| `gruvbox` | Gruvbox 复古暖调 | 浅色 / 深色 | 复古暖调大地色系 |
| `tokyo-night` | 东京夜色（Tokyo Night） | Day 浅色 / Night 深色 | 东京夜色深靛蓝与清透冷白 |
| `one-dark` | One Dark 经典（One Dark Pro） | One Light / One Dark | 经典 Atom / VS Code 均衡语法配色 |
| `nord` | 北欧极光（Nord） | Snow Storm / Polar Night | 北欧极地冷蓝低疲劳配色 |
| `dracula` | 德古拉暗紫（Dracula） | Alucard 浅色 / Dracula 深色 | 高辨识度暗紫经典配色 |
| `rose-pine` | 玫瑰松木（Rosé Pine） | Dawn 浅色 / Main 深色 | 松木、柔雾与暖金诗意配色 |
| `solarized` | Solarized 经典 | 浅色 / 深色 | 经典低眩光暖米与深青配色 |
| `catppuccin-macchiato` | Catppuccin 小猫玛奇朵 | Latte 蓝宝 / Macchiato 深色 | 小猫中对比度柔蓝暮夜风味 |
| `monokai-pro` | Monokai 经典（Monokai Pro） | 浅色 / 深色 | 经典暖炭黑配琥珀金、珊瑚红与薄荷绿 |
| `ayu` | Ayu 暖阳星夜 | Light / Mirage 深色 | 清新日光与柔和星夜深蓝配暖橘金 |
| `kanagawa` | 神奈川浪（Kanagawa） | Lotus 浅色 / Wave 深色 | 浮世绘墨蓝沉稳深色与和纸暖白 |
| `everforest` | 林间森绿（Everforest） | 浅色 / 深色 | 护眼柔和森林绿系 |
| `material-ocean` | Material 海洋深蓝 | Lighter / Ocean 深色 | 高对比度 Material 海洋深蓝 |
| `night-owl` | Night Owl 夜枭 | Light Owl / Night Owl | 专为夜间阅读优化的深海蓝配色 |
| `palenight` | Palenight 暮夜微紫 | 浅色 / 深色 | 温和紫灰夜色与轻盈晴蓝浅色 |
| `vesper` | Vesper 暮光琥珀 | 浅色 / 深色 | 极简纯黑底色点缀温暖琥珀与薄荷青 |
| `flexoki` | Flexoki 纸墨暖调 | 浅色 / 深色 | 纸墨印刷感温润书纸与松烟墨 |
| `poimandres` | Poimandres 极简薄荷 | 浅色 / 深色 | 语义留白风清冽薄荷与冰蓝点缀 |
| `horizon` | Horizon 落日地平线 | Bright / Dark | 温暖落日珊瑚红与暖杏色 |
| `synthwave-84` | Synthwave '84 合成波 | 浅色 / 深色 | 80 年代复古霓虹魅紫与电光粉青 |
| `shades-of-purple` | Shades of Purple 紫韵极客 | 浅色 / 深色 | 经典极客浓紫与鎏金高对比度配色 |
| `cobalt2` | Cobalt2 钴蓝经典 | 浅色 / 深色 | 标志性钴蓝底色配醒目明黄 |
| `cyberdream` | Cyberdream 赛博霓虹 | 浅色 / 深色 | 高对比度赛博极客纯黑电光青紫 |

## 二次开发与自定义源

```bash
npm run new -- my-theme
# 编辑 themes/my-theme/theme.json
npm run build:registry
npm run validate
```

详细规范与自建商店源接入方法见 [docs/THEME_AUTHORING.md](./docs/THEME_AUTHORING.md)。
