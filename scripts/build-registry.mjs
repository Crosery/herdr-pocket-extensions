#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const THEMES_DIR = join(ROOT, "themes");
const PLUGINS_DIR = join(ROOT, "plugins");
const ICON_THEMES_DIR = join(ROOT, "icon-themes");
const REGISTRY_PATH = join(ROOT, "registry.json");
const EXTENSIONS_PATH = join(ROOT, "extensions.json");

const THEME_ORDER = [
  "minimal-white",
  "obsidian-slate",
  "blush-pink",
  "github-clean",
  "catppuccin",
  "gruvbox",
  "tokyo-night",
  "one-dark",
  "nord",
  "dracula",
  "rose-pine",
  "solarized",
  "catppuccin-macchiato",
  "monokai-pro",
  "ayu",
  "kanagawa",
  "everforest",
  "material-ocean",
  "night-owl",
  "palenight",
  "vesper",
  "flexoki",
  "poimandres",
  "horizon",
  "synthwave-84",
  "shades-of-purple",
  "cobalt2",
  "cyberdream",
];

const FEATURED_THEMES = new Set([
  "minimal-white",
  "obsidian-slate",
  "blush-pink",
  "github-clean",
  "catppuccin",
  "gruvbox",
  "tokyo-night",
  "one-dark",
  "nord",
  "dracula",
  "rose-pine",
  "solarized",
]);

const PLUGIN_ORDER = [
  "ai-browser",
  "computer-use",
  "xiaoyang-herdr",
  "xiaoyang-uniflo",
  "xiaoyang-workspace",
  "xiaoyang-webfetch",
  "xiaoyang-webhooks",
  "webhook-feishu-bot",
  "webhook-dingtalk-bot",
  "webhook-bark-ios",
  "webhook-slack-discord",
  "prompt-code-reviewer",
  "prompt-incident-triage",
  "prompt-release-notes",
];

const FEATURED_PLUGINS = new Set([
  "ai-browser",
  "computer-use",
  "xiaoyang-herdr",
  "xiaoyang-uniflo",
  "webhook-feishu-bot",
  "prompt-code-reviewer",
]);

const ICON_THEME_ORDER = [
  "vscode-symbols",
  "tokyo-night-icons",
  "rose-pine-icons",
  "gruvbox-icons",
  "nord-icons",
  "dracula-icons",
];

const FEATURED_ICON_THEMES = new Set([
  "vscode-symbols",
  "tokyo-night-icons",
  "rose-pine-icons",
]);

function sortDirs(dirs, order) {
  return [...dirs].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
}

const themeDirs = sortDirs(
  readdirSync(THEMES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("."))
    .map((d) => d.name),
  THEME_ORDER,
);

const themes = themeDirs.map((dir) => {
  const filePath = join(THEMES_DIR, dir, "theme.json");
  const raw = readFileSync(filePath);
  const data = JSON.parse(raw.toString("utf8"));
  const sha256 = createHash("sha256").update(raw).digest("hex");
  return {
    id: data.id,
    name: data.name,
    nameZh: data.nameZh,
    version: data.version,
    author: data.author,
    ...(data.upstream ? { upstream: data.upstream } : {}),
    license: data.license,
    description: data.description,
    descriptionZh: data.descriptionZh,
    tags: data.tags,
    featured: FEATURED_THEMES.has(data.id),
    defaultMode: data.defaultMode,
    modes: data.modes,
    preview: data.preview,
    path: `themes/${dir}/theme.json`,
    sha256,
  };
});

const pluginDirs = existsSync(PLUGINS_DIR)
  ? sortDirs(
      readdirSync(PLUGINS_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith("."))
        .map((d) => d.name),
      PLUGIN_ORDER,
    )
  : [];

const plugins = pluginDirs.map((dir) => {
  const filePath = join(PLUGINS_DIR, dir, "plugin.json");
  const raw = readFileSync(filePath);
  const data = JSON.parse(raw.toString("utf8"));
  const sha256 = createHash("sha256").update(raw).digest("hex");
  return {
    id: data.id,
    kind: "plugin",
    name: data.name,
    nameZh: data.nameZh,
    version: data.version,
    author: data.author,
    ...(data.upstream ? { upstream: data.upstream } : {}),
    license: data.license,
    category: data.category,
    icon: data.icon,
    description: data.description,
    descriptionZh: data.descriptionZh,
    tags: data.tags,
    platforms: data.platforms,
    featured: FEATURED_PLUGINS.has(data.id),
    ...(data.optional !== undefined ? { optional: data.optional } : {}),
    ...(data.requiresRelay !== undefined ? { requiresRelay: data.requiresRelay } : {}),
    ...(data.capability ? { capability: data.capability } : {}),
    ...(data.webhookPreset ? { webhookPreset: data.webhookPreset } : {}),
    ...(data.commands ? { commandCount: data.commands.length } : {}),
    path: `plugins/${dir}/plugin.json`,
    sha256,
  };
});

const iconThemeDirs = existsSync(ICON_THEMES_DIR)
  ? sortDirs(
      readdirSync(ICON_THEMES_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith("."))
        .map((d) => d.name),
      ICON_THEME_ORDER,
    )
  : [];

const iconThemes = iconThemeDirs.map((dir) => {
  const filePath = join(ICON_THEMES_DIR, dir, "icon-theme.json");
  const raw = readFileSync(filePath);
  const data = JSON.parse(raw.toString("utf8"));
  const sha256 = createHash("sha256").update(raw).digest("hex");
  return {
    id: data.id,
    kind: "icon-theme",
    name: data.name,
    nameZh: data.nameZh,
    version: data.version,
    author: data.author,
    ...(data.upstream ? { upstream: data.upstream } : {}),
    license: data.license,
    description: data.description,
    descriptionZh: data.descriptionZh,
    tags: data.tags,
    featured: FEATURED_ICON_THEMES.has(data.id),
    style: data.style,
    folderStyle: data.folderStyle,
    preview: data.preview,
    path: `icon-themes/${dir}/icon-theme.json`,
    sha256,
  };
});

const updatedAt = new Date().toISOString().slice(0, 10) + "T00:00:00Z";
const storeMeta = {
  id: "herdr-pocket-official",
  name: "Herdr Pocket Extensions",
  nameZh: "Herdr Pocket 官方扩展市场",
  description: "Official themes, file icon themes, and optional plugins marketplace for Herdr Pocket (Desktop, H5, HarmonyOS, Android & iOS).",
  descriptionZh: "Herdr Pocket 官方扩展市场：统一提供主流双模式配色主题、VS Code 风格文件图标主题与按需安装的功能插件。",
  homepage: "https://github.com/Crosery/herdr-pocket-extensions",
};

const extensionsCatalog = {
  schemaVersion: 1,
  store: storeMeta,
  updatedAt,
  themes,
  iconThemes,
  plugins,
};

// Keep registry.json in sync for backward compatibility with older theme-only clients (v0.2.67-v0.2.69).
const legacyThemeRegistry = {
  schemaVersion: 1,
  store: storeMeta,
  updatedAt,
  themes,
};

writeFileSync(EXTENSIONS_PATH, JSON.stringify(extensionsCatalog, null, 2) + "\n", "utf8");
writeFileSync(REGISTRY_PATH, JSON.stringify(legacyThemeRegistry, null, 2) + "\n", "utf8");
console.log(
  `Built extensions.json (${themes.length} themes + ${iconThemes.length} icon themes + ${plugins.length} plugins) and legacy registry.json.`,
);
