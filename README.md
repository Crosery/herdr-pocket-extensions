# Herdr Pocket Themes

Official theme store repository and standardized Theme Pack v1 specification for [Herdr Pocket](https://github.com/Crosery/herdr-pocket).

[简体中文说明](./README.zh-CN.md) · [Theme Authoring Guide](./docs/THEME_AUTHORING.md) · [Theme Schema v1](./schema/theme-pack.v1.schema.json)

## Store Source URL

Herdr Pocket connects to this repository automatically as its default theme store:

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-themes/main/registry.json
```

(Mainland China mirrors such as `gh-proxy` / `jsDelivr` are automatically probed by the client.)

## Included Themes

| ID | Name | Modes | Style |
| --- | --- | --- | --- |
| `blush-pink` | Blush Pink (樱粉默认) | Light / Dark | Default warm blush aesthetic |
| `minimal-white` | Minimal White (极简纯白) | Light / Dark | Crisp paper-white & neutral gray minimalism |
| `obsidian-slate` | Obsidian Slate (静谧暗灰) | Light / Dark | Neutral graphite dark & soft stone light |
| `catppuccin` | Catppuccin | Light (Latte) / Dark (Mocha) | Soothing pastel palette |
| `tokyo-night` | Tokyo Night | Light (Day) / Dark (Night) | Deep indigo neon clarity |
| `nord` | Nord | Light (Snow Storm) / Dark (Polar Night) | Arctic blue-gray calm |
| `rose-pine` | Rosé Pine | Light (Dawn) / Dark (Main) | Soft pine, rose, and gold |
| `github-clean` | GitHub Clean | Light / Dark | Crisp GitHub Primer neutrality |
| `dracula` | Dracula | Light (Alucard) / Dark | High-contrast violet dark |
| `solarized` | Solarized | Light / Dark | Classic precision low-glare tones |
| `gruvbox` | Gruvbox | Light / Dark | Retro warm groove earth tones |
| `everforest` | Everforest | Light / Dark | Comfortable forest green palette |

## Create & Validate Your Own Theme

```bash
npm run new -- my-theme
# edit themes/my-theme/theme.json
npm run build:registry
npm run validate
```

All themes are pure, declarative CSS token + xterm.js palette packs validated for schema compliance, CSS injection safety, WCAG AA contrast, and SHA-256 integrity.
