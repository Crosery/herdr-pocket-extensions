#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const THEMES_DIR = join(ROOT, "themes");
const PLUGINS_DIR = join(ROOT, "plugins");
const ICON_THEMES_DIR = join(ROOT, "icon-themes");
const REGISTRY_PATH = join(ROOT, "registry.json");
const EXTENSIONS_PATH = join(ROOT, "extensions.json");

const REQUIRED_TOKENS = [
  "page", "page-top", "page-bottom",
  "surface", "surface-2", "surface-3",
  "glass", "glass-strong",
  "divider", "line-soft", "line-pink",
  "ink", "muted", "faint",
  "primary", "primary-hover", "on-primary",
  "accent-text", "accent-soft",
  "lav", "lav-text", "lav-soft",
  "mint-text", "mint-soft",
  "sky-text", "sky-soft",
  "blush-text", "blush-soft",
  "warn-text", "warn-soft",
  "idle-text", "idle-soft",
  "tp-term-bg", "tp-term-fg", "tp-term-scroll", "tp-term-scroll-hover", "tp-term-drop-bg", "tp-term-drop-fg",
  "syn-comment", "syn-keyword", "syn-string", "syn-number", "syn-type", "syn-fn",
  "syn-prop", "syn-operator", "syn-tag", "syn-attr", "syn-var", "syn-punct",
  "shadow-sm", "shadow", "shadow-lg", "btn-glow", "ring-focus", "aura",
];
const OPTIONAL_TOKENS = ["r-xs", "r-sm", "r-md", "r-card", "r-xl"];
const ALLOWED_TOKENS = new Set([...REQUIRED_TOKENS, ...OPTIONAL_TOKENS]);
const REQUIRED_TERMINAL_KEYS = [
  "background", "foreground", "cursor", "cursorAccent", "selectionBackground",
  "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white",
  "brightBlack", "brightRed", "brightGreen", "brightYellow", "brightBlue", "brightMagenta", "brightCyan", "brightWhite",
];
const ALLOWED_LICENSES = new Set([
  "MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC",
  "MPL-2.0", "CC0-1.0", "GPL-3.0-only", "AGPL-3.0-only",
]);
const ALLOWED_PLUGIN_CATEGORIES = new Set(["capability", "webhook", "commands", "workflow"]);
const ALLOWED_PLUGIN_ICONS = new Set([
  "globe", "terminal", "database", "folder-search", "book-open", "webhook",
  "bell", "code", "shield-alert", "file-text", "sparkles", "blocks",
]);
const ALLOWED_PLATFORMS = new Set(["desktop", "h5", "mobile"]);
const ALLOWED_ICON_STYLES = new Set(["filled", "outlined", "duotone", "minimal"]);
const PREVIEW_ICON_KEYS = ["folder", "folderSrc", "ts", "js", "py", "html", "md", "json"];

const FORBIDDEN_CSS_RE = /(?:url\s*\(|@import|expression\s*\(|javascript:|data:|<script|[;{}])/i;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const CMD_RE = /^\/[a-z0-9][a-z0-9_-]{1,31}$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const HEX_RE = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/;

function parseHexRgb(value) {
  if (typeof value !== "string") return null;
  const m = HEX_RE.exec(value.trim());
  if (!m) return null;
  const hex = m[1];
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}
function relativeLuminance([r, g, b]) {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrastRatio(hexA, hexB) {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return null;
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function sha256File(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}
function assertCssSafe(value, label, errors) {
  if (typeof value !== "string" || !value.trim() || value.length > 600) {
    errors.push(`${label}: must be a non-empty string <= 600 chars`);
    return;
  }
  if (FORBIDDEN_CSS_RE.test(value)) {
    errors.push(`${label}: contains forbidden CSS token/syntax (${value.slice(0, 80)})`);
  }
}

const errors = [];

// 1. Validate themes
const themeDirs = readdirSync(THEMES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("."))
  .map((d) => d.name)
  .sort();
if (themeDirs.length === 0) errors.push("No theme directories found under themes/");

const seenThemeIds = new Set();
const computedThemes = new Map();

for (const dir of themeDirs) {
  const filePath = join(THEMES_DIR, dir, "theme.json");
  if (!existsSync(filePath)) {
    errors.push(`themes/${dir}: missing theme.json`);
    continue;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`themes/${dir}/theme.json: invalid JSON (${err.message})`);
    continue;
  }
  const pfx = `themes/${dir}/theme.json`;
  if (data.schemaVersion !== 1) errors.push(`${pfx}: schemaVersion must be 1`);
  if (!ID_RE.test(String(data.id ?? ""))) errors.push(`${pfx}: invalid id "${data.id}"`);
  if (data.id !== dir) errors.push(`${pfx}: id "${data.id}" must match directory name "${dir}"`);
  if (seenThemeIds.has(data.id)) errors.push(`${pfx}: duplicate theme id "${data.id}"`);
  seenThemeIds.add(data.id);
  if (typeof data.name !== "string" || data.name.length < 2 || data.name.length > 48) errors.push(`${pfx}: invalid name`);
  if (typeof data.nameZh !== "string" || data.nameZh.length < 1 || data.nameZh.length > 48) errors.push(`${pfx}: invalid nameZh`);
  if (!SEMVER_RE.test(String(data.version ?? ""))) errors.push(`${pfx}: version must be semver`);
  if (!data.author || typeof data.author.name !== "string" || !data.author.name.trim()) errors.push(`${pfx}: author.name is required`);
  if (data.author?.url && !String(data.author.url).startsWith("https://")) errors.push(`${pfx}: author.url must start with https://`);
  if (data.upstream !== undefined) {
    if (!data.upstream || typeof data.upstream !== "object" || Array.isArray(data.upstream)) {
      errors.push(`${pfx}: upstream must be an object`);
    } else {
      if (typeof data.upstream.name !== "string" || !data.upstream.name.trim()) errors.push(`${pfx}: upstream.name required`);
      if (typeof data.upstream.repoUrl !== "string" || !data.upstream.repoUrl.startsWith("https://")) {
        errors.push(`${pfx}: upstream.repoUrl must start with https://`);
      }
      if (!ALLOWED_LICENSES.has(data.upstream.license)) errors.push(`${pfx}: upstream.license "${data.upstream.license}" not allowed`);
    }
  }
  if (!ALLOWED_LICENSES.has(data.license)) errors.push(`${pfx}: license "${data.license}" not allowed`);
  if (typeof data.description !== "string" || data.description.length < 6) errors.push(`${pfx}: description too short`);
  if (typeof data.descriptionZh !== "string" || data.descriptionZh.length < 4) errors.push(`${pfx}: descriptionZh too short`);
  if (!Array.isArray(data.tags) || data.tags.length < 1 || data.tags.length > 8) errors.push(`${pfx}: invalid tags`);
  if (!Array.isArray(data.modes) || data.modes.length < 1 || !data.modes.every((m) => m === "light" || m === "dark")) errors.push(`${pfx}: invalid modes`);
  if (!data.modes?.includes(data.defaultMode)) errors.push(`${pfx}: defaultMode not in modes`);

  for (const mode of data.modes ?? []) {
    const pv = data.preview?.[mode];
    if (!pv) errors.push(`${pfx}: missing preview.${mode}`);
    else {
      for (const k of ["page", "surface", "primary", "ink", "accent"]) {
        if (!HEX_RE.test(String(pv[k] ?? ""))) errors.push(`${pfx}: preview.${mode}.${k} must be hex color`);
      }
    }
    const variant = data.variants?.[mode];
    if (!variant || typeof variant !== "object") {
      errors.push(`${pfx}: missing variants.${mode}`);
      continue;
    }
    const tokens = variant.tokens ?? {};
    for (const key of REQUIRED_TOKENS) if (!(key in tokens)) errors.push(`${pfx}: variants.${mode}.tokens missing "${key}"`);
    for (const [k, v] of Object.entries(tokens)) {
      if (!ALLOWED_TOKENS.has(k)) errors.push(`${pfx}: variants.${mode}.tokens unknown key "${k}"`);
      else assertCssSafe(v, `${pfx}: variants.${mode}.tokens.${k}`, errors);
    }
    const term = variant.terminal ?? {};
    for (const key of REQUIRED_TERMINAL_KEYS) if (!(key in term)) errors.push(`${pfx}: variants.${mode}.terminal missing "${key}"`);
    for (const [k, v] of Object.entries(term)) {
      if (!REQUIRED_TERMINAL_KEYS.includes(k)) errors.push(`${pfx}: variants.${mode}.terminal unknown key "${k}"`);
      else assertCssSafe(v, `${pfx}: variants.${mode}.terminal.${k}`, errors);
    }
    const inkOnSurface = contrastRatio(tokens.ink, tokens.surface);
    if (inkOnSurface !== null && inkOnSurface < 4.5) errors.push(`${pfx}: variants.${mode} contrast(ink, surface) < 4.5`);
    const inkOnPage = contrastRatio(tokens.ink, tokens.page);
    if (inkOnPage !== null && inkOnPage < 4.5) errors.push(`${pfx}: variants.${mode} contrast(ink, page) < 4.5`);
    const mutedOnSurface = contrastRatio(tokens.muted, tokens.surface);
    if (mutedOnSurface !== null && mutedOnSurface < 3.0) errors.push(`${pfx}: variants.${mode} contrast(muted, surface) < 3.0`);
    const termContrast = contrastRatio(term.foreground, term.background);
    if (termContrast !== null && termContrast < 4.5) errors.push(`${pfx}: variants.${mode} contrast(terminal.fg, terminal.bg) < 4.5`);
  }
  computedThemes.set(data.id, { path: `themes/${dir}/theme.json`, sha256: sha256File(filePath), version: data.version });
}

// 2. Validate plugins
const pluginDirs = existsSync(PLUGINS_DIR)
  ? readdirSync(PLUGINS_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => d.name)
      .sort()
  : [];
if (pluginDirs.length === 0) errors.push("No plugin directories found under plugins/");

const seenPluginIds = new Set();
const computedPlugins = new Map();

for (const dir of pluginDirs) {
  const filePath = join(PLUGINS_DIR, dir, "plugin.json");
  if (!existsSync(filePath)) {
    errors.push(`plugins/${dir}: missing plugin.json`);
    continue;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`plugins/${dir}/plugin.json: invalid JSON (${err.message})`);
    continue;
  }
  const pfx = `plugins/${dir}/plugin.json`;
  if (data.schemaVersion !== 1) errors.push(`${pfx}: schemaVersion must be 1`);
  if (data.kind !== "plugin") errors.push(`${pfx}: kind must be "plugin"`);
  if (!ID_RE.test(String(data.id ?? ""))) errors.push(`${pfx}: invalid id "${data.id}"`);
  if (data.id !== dir) errors.push(`${pfx}: id "${data.id}" must match directory name "${dir}"`);
  if (seenPluginIds.has(data.id)) errors.push(`${pfx}: duplicate plugin id "${data.id}"`);
  seenPluginIds.add(data.id);
  if (typeof data.name !== "string" || data.name.length < 2 || data.name.length > 48) errors.push(`${pfx}: invalid name`);
  if (typeof data.nameZh !== "string" || data.nameZh.length < 1 || data.nameZh.length > 48) errors.push(`${pfx}: invalid nameZh`);
  if (!SEMVER_RE.test(String(data.version ?? ""))) errors.push(`${pfx}: version must be semver`);
  if (!data.author || typeof data.author.name !== "string" || !data.author.name.trim()) errors.push(`${pfx}: author.name required`);
  if (data.author?.url && !String(data.author.url).startsWith("https://")) errors.push(`${pfx}: author.url must start with https://`);
  if (data.upstream !== undefined) {
    if (!data.upstream || typeof data.upstream !== "object" || Array.isArray(data.upstream)) {
      errors.push(`${pfx}: upstream must be an object`);
    } else {
      if (typeof data.upstream.name !== "string" || !data.upstream.name.trim()) errors.push(`${pfx}: upstream.name required`);
      if (typeof data.upstream.repoUrl !== "string" || !data.upstream.repoUrl.startsWith("https://")) {
        errors.push(`${pfx}: upstream.repoUrl must start with https://`);
      }
      if (!ALLOWED_LICENSES.has(data.upstream.license)) errors.push(`${pfx}: upstream.license "${data.upstream.license}" not allowed`);
    }
  }
  if (!ALLOWED_LICENSES.has(data.license)) errors.push(`${pfx}: license "${data.license}" not allowed`);
  if (!ALLOWED_PLUGIN_CATEGORIES.has(data.category)) errors.push(`${pfx}: invalid category "${data.category}"`);
  if (!ALLOWED_PLUGIN_ICONS.has(data.icon)) errors.push(`${pfx}: invalid icon "${data.icon}"`);
  if (typeof data.description !== "string" || data.description.length < 6) errors.push(`${pfx}: description too short`);
  if (typeof data.descriptionZh !== "string" || data.descriptionZh.length < 4) errors.push(`${pfx}: descriptionZh too short`);
  if (!Array.isArray(data.tags) || data.tags.length < 1 || data.tags.length > 8) errors.push(`${pfx}: invalid tags`);
  if (!Array.isArray(data.platforms) || data.platforms.length < 1 || !data.platforms.every((p) => ALLOWED_PLATFORMS.has(p))) {
    errors.push(`${pfx}: invalid platforms`);
  }
  if (data.webhookPreset) {
    if (!String(data.webhookPreset.urlPlaceholder ?? "").startsWith("https://")) {
      errors.push(`${pfx}: webhookPreset.urlPlaceholder must start with https://`);
    }
  }
  if (data.commands) {
    if (!Array.isArray(data.commands) || data.commands.length === 0 || data.commands.length > 12) {
      errors.push(`${pfx}: commands must be 1..12 items`);
    } else {
      for (const cmd of data.commands) {
        if (!CMD_RE.test(String(cmd.name ?? ""))) errors.push(`${pfx}: invalid command name "${cmd.name}"`);
        if (typeof cmd.description !== "string" || cmd.description.length < 2) errors.push(`${pfx}: invalid command description`);
        if (typeof cmd.template !== "string" || cmd.template.length < 4) errors.push(`${pfx}: invalid command template`);
      }
    }
  }
  computedPlugins.set(data.id, { path: `plugins/${dir}/plugin.json`, sha256: sha256File(filePath), version: data.version });
}

// 3. Validate file icon themes
const iconThemeDirs = existsSync(ICON_THEMES_DIR)
  ? readdirSync(ICON_THEMES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => d.name)
      .sort()
  : [];
const seenIconThemeIds = new Set();
const computedIconThemes = new Map();

for (const dir of iconThemeDirs) {
  const filePath = join(ICON_THEMES_DIR, dir, "icon-theme.json");
  if (!existsSync(filePath)) {
    errors.push(`icon-themes/${dir}: missing icon-theme.json`);
    continue;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`icon-themes/${dir}/icon-theme.json: invalid JSON (${err.message})`);
    continue;
  }
  const pfx = `icon-themes/${dir}/icon-theme.json`;
  if (data.schemaVersion !== 1) errors.push(`${pfx}: schemaVersion must be 1`);
  if (data.kind !== "icon-theme") errors.push(`${pfx}: kind must be "icon-theme"`);
  if (!ID_RE.test(String(data.id ?? ""))) errors.push(`${pfx}: invalid id "${data.id}"`);
  if (data.id !== dir) errors.push(`${pfx}: id "${data.id}" must match directory name "${dir}"`);
  if (seenIconThemeIds.has(data.id)) errors.push(`${pfx}: duplicate icon-theme id "${data.id}"`);
  seenIconThemeIds.add(data.id);
  if (typeof data.name !== "string" || data.name.length < 2 || data.name.length > 48) errors.push(`${pfx}: invalid name`);
  if (typeof data.nameZh !== "string" || data.nameZh.length < 1 || data.nameZh.length > 48) errors.push(`${pfx}: invalid nameZh`);
  if (!SEMVER_RE.test(String(data.version ?? ""))) errors.push(`${pfx}: version must be semver`);
  if (!data.author || typeof data.author.name !== "string" || !data.author.name.trim()) errors.push(`${pfx}: author.name required`);
  if (data.author?.url && !String(data.author.url).startsWith("https://")) errors.push(`${pfx}: author.url must start with https://`);
  if (data.upstream !== undefined) {
    if (!data.upstream || typeof data.upstream !== "object" || Array.isArray(data.upstream)) {
      errors.push(`${pfx}: upstream must be an object`);
    } else {
      if (typeof data.upstream.name !== "string" || !data.upstream.name.trim()) errors.push(`${pfx}: upstream.name required`);
      if (typeof data.upstream.repoUrl !== "string" || !data.upstream.repoUrl.startsWith("https://")) {
        errors.push(`${pfx}: upstream.repoUrl must start with https://`);
      }
      if (!ALLOWED_LICENSES.has(data.upstream.license)) errors.push(`${pfx}: upstream.license "${data.upstream.license}" not allowed`);
    }
  }
  if (!ALLOWED_LICENSES.has(data.license)) errors.push(`${pfx}: license "${data.license}" not allowed`);
  if (typeof data.description !== "string" || data.description.length < 6) errors.push(`${pfx}: description too short`);
  if (typeof data.descriptionZh !== "string" || data.descriptionZh.length < 4) errors.push(`${pfx}: descriptionZh too short`);
  if (!Array.isArray(data.tags) || data.tags.length < 1 || data.tags.length > 8) errors.push(`${pfx}: invalid tags`);
  if (!ALLOWED_ICON_STYLES.has(data.style)) errors.push(`${pfx}: invalid style "${data.style}"`);
  if (!ALLOWED_ICON_STYLES.has(data.folderStyle)) errors.push(`${pfx}: invalid folderStyle "${data.folderStyle}"`);
  if (!data.preview || typeof data.preview !== "object") errors.push(`${pfx}: preview missing`);
  else {
    if (!ALLOWED_ICON_STYLES.has(data.preview.style)) errors.push(`${pfx}: invalid preview.style`);
    if (!ALLOWED_ICON_STYLES.has(data.preview.folderStyle)) errors.push(`${pfx}: invalid preview.folderStyle`);
    for (const k of PREVIEW_ICON_KEYS) {
      const val = String(data.preview[k] ?? "");
      if (val !== "currentColor" && !HEX_RE.test(val)) errors.push(`${pfx}: preview.${k} must be hex color or currentColor`);
    }
  }
  if (!data.palette || typeof data.palette !== "object" || Object.keys(data.palette).length === 0) {
    errors.push(`${pfx}: palette required`);
  } else {
    for (const [k, v] of Object.entries(data.palette)) {
      if (v !== "currentColor" && !HEX_RE.test(String(v))) errors.push(`${pfx}: palette.${k} invalid color`);
    }
  }
  if (data.lightPalette) {
    for (const [k, v] of Object.entries(data.lightPalette)) {
      if (v !== "currentColor" && !HEX_RE.test(String(v))) errors.push(`${pfx}: lightPalette.${k} invalid color`);
    }
  }
  computedIconThemes.set(data.id, {
    path: `icon-themes/${dir}/icon-theme.json`,
    sha256: sha256File(filePath),
    version: data.version,
  });
}

function checkIndexList(list, computed, label) {
  if (!Array.isArray(list)) {
    errors.push(`${label}: must be an array`);
    return;
  }
  if (list.length !== computed.size) errors.push(`${label}: lists ${list.length}, found ${computed.size} on disk`);
  for (const item of list) {
    const actual = computed.get(item.id);
    if (!actual) {
      errors.push(`${label}: references unknown id "${item.id}"`);
      continue;
    }
    if (item.path !== actual.path) errors.push(`${label}: path mismatch for "${item.id}"`);
    if (item.sha256 !== actual.sha256) errors.push(`${label}: stale sha256 for "${item.id}" — run \`npm run build:registry\``);
    if (item.version !== actual.version) errors.push(`${label}: stale version for "${item.id}"`);
  }
}

if (!existsSync(EXTENSIONS_PATH)) {
  errors.push("extensions.json is missing — run `npm run build:registry`");
} else {
  const ext = JSON.parse(readFileSync(EXTENSIONS_PATH, "utf8"));
  if (ext.schemaVersion !== 1) errors.push("extensions.json: schemaVersion must be 1");
  checkIndexList(ext.themes, computedThemes, "extensions.json#themes");
  checkIndexList(ext.iconThemes ?? [], computedIconThemes, "extensions.json#iconThemes");
  checkIndexList(ext.plugins, computedPlugins, "extensions.json#plugins");
}

if (!existsSync(REGISTRY_PATH)) {
  errors.push("registry.json is missing — run `npm run build:registry`");
} else {
  const reg = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
  if (reg.schemaVersion !== 1) errors.push("registry.json: schemaVersion must be 1");
  checkIndexList(reg.themes, computedThemes, "registry.json#themes");
}

if (errors.length > 0) {
  console.error(`Validation FAILED (${errors.length} error${errors.length === 1 ? "" : "s"}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `OK: validated ${computedThemes.size} themes + ${computedIconThemes.size} icon themes + ${computedPlugins.size} plugins + extensions.json & registry.json.`,
);
