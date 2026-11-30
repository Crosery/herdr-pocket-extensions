#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const THEMES_DIR = join(ROOT, "themes");
const REGISTRY_PATH = join(ROOT, "registry.json");

const FEATURED_ORDER = [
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

const FEATURED_SET = new Set([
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

const dirs = readdirSync(THEMES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("."))
  .map((d) => d.name)
  .sort((a, b) => {
    const ia = FEATURED_ORDER.indexOf(a);
    const ib = FEATURED_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

const themes = dirs.map((dir) => {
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
    license: data.license,
    description: data.description,
    descriptionZh: data.descriptionZh,
    tags: data.tags,
    featured: FEATURED_SET.has(data.id),
    defaultMode: data.defaultMode,
    modes: data.modes,
    preview: data.preview,
    path: `themes/${dir}/theme.json`,
    sha256,
  };
});

const registry = {
  schemaVersion: 1,
  store: {
    id: "herdr-pocket-official",
    name: "Herdr Pocket Official Themes",
    nameZh: "Herdr Pocket 官方主题商店",
    description: "Curated light, minimal white, dark, and classic developer themes for Herdr Pocket.",
    descriptionZh: "Herdr Pocket 官方精选主题源，内置极简纯白、深邃暗灰与多款主流开发者配色。",
    homepage: "https://github.com/Crosery/herdr-pocket-themes",
  },
  updatedAt: new Date().toISOString().slice(0, 10) + "T00:00:00Z",
  themes,
};

writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n", "utf8");
console.log(`Built registry.json with ${themes.length} theme packs.`);
