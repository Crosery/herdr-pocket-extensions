# Herdr Pocket Themes

Official theme store repository and standardized Theme Pack v1 specification for [Herdr Pocket](https://github.com/Crosery/herdr-pocket).

[简体中文说明](./README.zh-CN.md) · [Theme Authoring Guide](./docs/THEME_AUTHORING.md) · [Theme Schema v1](./schema/theme-pack.v1.schema.json)

## Store Source URL

Herdr Pocket connects to this repository automatically as its default theme store:

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-themes/main/registry.json
```

(Mainland China mirrors such as `gh-proxy` / `jsDelivr` are automatically probed by the client.)

## Included Themes (28 Dual-Mode Packs)

Every theme lives in its own folder under `themes/<id>/` (`theme.json` + `README.md`) and strictly controls colors/surfaces/terminal palettes without altering user font preferences.

| ID | Name | Modes | Style |
| --- | --- | --- | --- |
| `minimal-white` | Minimal White (极简纯白) | Light / Dark | Default crisp pure-white & carbon dark minimalism |
| `obsidian-slate` | Obsidian Slate (静谧暗灰) | Light / Dark | Neutral graphite dark & soft stone light |
| `blush-pink` | Blush Pink (樱粉经典) | Light / Dark | Classic warm blush pink & lavender palette |
| `github-clean` | GitHub Clean | Light / Dark | Crisp GitHub Primer neutrality |
| `catppuccin` | Catppuccin (小猫柔彩) | Light (Latte) / Dark (Mocha) | Soothing pastel palette |
| `gruvbox` | Gruvbox | Light / Dark | Retro warm groove earth tones |
| `tokyo-night` | Tokyo Night | Light (Day) / Dark (Night) | Deep indigo neon clarity |
| `one-dark` | One Dark Pro | Light (One Light) / Dark | Classic Atom / VS Code balanced syntax palette |
| `nord` | Nord | Light (Snow Storm) / Dark (Polar Night) | Arctic blue-gray calm |
| `dracula` | Dracula | Light (Alucard) / Dark | High-contrast violet dark |
| `rose-pine` | Rosé Pine | Light (Dawn) / Dark (Main) | Soft pine, rose, and gold |
| `solarized` | Solarized | Light / Dark | Classic precision low-glare tones |
| `catppuccin-macchiato` | Catppuccin Macchiato (小猫玛奇朵) | Light (Latte Sapphire) / Dark (Macchiato) | Medium-contrast Catppuccin pastel flavor |
| `monokai-pro` | Monokai Pro | Light / Dark | Warm charcoal with vivid amber, coral & mint |
| `ayu` | Ayu | Light / Dark (Mirage) | Clean daylight & twilight dark with warm tangerine |
| `kanagawa` | Kanagawa (神奈川浪) | Light (Lotus) / Dark (Wave) | Indigo ink & warm rice-paper ukiyo-e tones |
| `everforest` | Everforest | Light / Dark | Comfortable forest green palette |
| `material-ocean` | Material Ocean | Light (Lighter) / Dark (Ocean) | High-contrast deep ocean blue Material palette |
| `night-owl` | Night Owl | Light (Light Owl) / Dark (Night Owl) | Late-night readable deep navy & teal |
| `palenight` | Palenight | Light / Dark | Gentle indigo-slate Material Palenight |
| `vesper` | Vesper | Light / Dark | Minimal obsidian dark with warm amber & peppermint |
| `flexoki` | Flexoki | Light / Dark | Analog warm paper & deep carbon ink |
| `poimandres` | Poimandres | Light / Dark | Minimal semantic dark with mint & ice blue |
| `horizon` | Horizon | Light (Bright) / Dark | Warm sunset coral & peach accents |
| `synthwave-84` | Synthwave '84 | Light / Dark | 80s retro neon synthwave magenta & cyan |
| `shades-of-purple` | Shades of Purple | Light / Dark | Royal purple & vibrant golden yellow |
| `cobalt2` | Cobalt2 | Light / Dark | Signature cobalt blue & bright yellow |
| `cyberdream` | Cyberdream | Light / Dark | High-contrast obsidian with electric cyan & violet |

## Create & Validate Your Own Theme

```bash
npm run new -- my-theme
# edit themes/my-theme/theme.json
npm run build:registry
npm run validate
```

All themes are pure, declarative CSS token + xterm.js palette packs validated for schema compliance, CSS injection safety, WCAG AA contrast, and SHA-256 integrity.
