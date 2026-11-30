# Herdr Pocket 主题包二次开发与商店源接入规范（Schema v1）

Herdr Pocket 的主题系统采用**声明式纯 Token 规范（`schemaVersion: 1`）**，不执行任何第三方脚本，支持：

- 桌面端（macOS / Windows / Linux）、H5 网页端与 HarmonyOS 客户端实时热切换；
- 同时覆盖 UI 全部语义色板、语法高亮与内置 xterm.js 终端 16 色调色板；
- 独立浅色（`light`）与深色（`dark`）双变体，配合客户端「跟随系统 / 浅色 / 深色」无缝切换；
- 自定义主题商店源（任意 HTTPS `registry.json`）与本地 `.json` 主题导入调试。

---

## 1. 快速创建一个新主题

```bash
git clone https://github.com/Crosery/herdr-pocket-themes.git
cd herdr-pocket-themes
npm run new -- my-theme
```

编辑生成的 `themes/my-theme/theme.json`，然后重建索引并运行全量合规校验（Schema + CSS 安全白名单 + WCAG AA 对比度 + SHA-256）：

```bash
npm run build:registry
npm run validate
```

---

## 2. 本地实时调试（二次开发）

在 Herdr Pocket 客户端中打开 **设置 → 外观 → 主题商店**：

1. 点击 **「导入本地主题 JSON」** 选择你的 `themes/my-theme/theme.json`，即可即时预览完整浅色/深色与终端效果；
2. 修改 `theme.json` 后再次导入（相同 `id` 会原地覆盖更新），立即生效无需重启客户端；
3. 也可以点击 **「导出当前主题模板」** 从任意已安装主题起步微调。

---

## 3. 搭建你自己的主题商店源

任何静态托管（GitHub 仓库、Gitee、自建 Nginx / CDN）只要提供符合 `schema/registry.v1.schema.json` 的 `registry.json` 与对应相对路径下的 `themes/<id>/theme.json` 文件，即可作为主题源被 Herdr Pocket 订阅：

1. Fork 本仓库或按相同结构维护 `registry.json` + `themes/<id>/theme.json`；
2. 在 Herdr Pocket **设置 → 外观 → 主题商店 → 商店源管理** 中添加你的 `registry.json` HTTPS 地址；
3. 客户端拉取主题包时会自动校验 `schemaVersion`、`sha256` 完整性及安全 CSS 白名单。

---

## 4. 安全与无障碍硬性约束

- **仅控制配色与视觉，不修改字体**：主题包严禁覆盖 `--font-body` / `--font-cute` / `--font-mono` 等字体 Token，用户选择的 UI 字体与终端字体在任意主题切换下必须保持不变；
- **仅允许白名单 CSS Token**：不允许任意 CSS 规则或 JS 脚本；所有值拒绝 `url(...)`、`@import`、`expression(...)`、`javascript:`、`data:` 及 `; { }` 注入字符；
- **许可证兼容**：必须使用 AGPL-3.0 兼容的开源协议（推荐 `MIT`）；
- **对比度底线（WCAG AA）**：
  - `--ink` 相对 `--surface` 与 `--page` 对比度 `>= 4.5:1`；
  - `--muted` 相对 `--surface` 对比度 `>= 3.0:1`；
  - 终端 `foreground` 相对 `background` 对比度 `>= 4.5:1`。

---

## 5. 向官方商店提交 PR

1. 新增目录 `themes/<your-id>/theme.json` 与 `themes/<your-id>/README.md`；
2. 运行 `npm run build:registry && npm run validate` 确保 0 报错；
3. 提交 Pull Request，GitHub Actions 会自动执行全套验证。
