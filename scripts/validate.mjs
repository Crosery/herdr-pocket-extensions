#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const THEMES_DIR = join(ROOT, "themes");
const REGISTRY_PATH = join(ROOT, "registry.json");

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

const OPTIONAL_TOKENS = [
  "r-xs", "r-sm", "r-md", "r-card", "r-xl",
  "font-body", "font-cute", "font-mono",
];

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

const FORBIDDEN_CSS_RE = /(?:url\s*\(|@import|expression\s*\(|javascript:|data:|<script|[;{}])/i;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const HEX_RE = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/;

function parseHexRgb(value) {
  if (typeof value !== "string") return null;
  const m = HEX_RE.exec(value.trim());
  if (!m) return null;
  const hex = m[1];
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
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
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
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
const dirs = readdirSync(THEMES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("."))
  .map((d) => d.name)
  .sort();

if (dirs.length === 0) {
  errors.push("No theme directories found under themes/");
}

const seenIds = new Set();
const computed = new Map();

for (const dir of dirs) {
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
  if (seenIds.has(data.id)) errors.push(`${pfx}: duplicate theme id "${data.id}"`);
  seenIds.add(data.id);

  if (typeof data.name !== "string" || data.name.length < 2 || data.name.length > 48) {
    errors.push(`${pfx}: invalid name`);
  }
  if (typeof data.nameZh !== "string" || data.nameZh.length < 1 || data.nameZh.length > 48) {
    errors.push(`${pfx}: invalid nameZh`);
  }
  if (!SEMVER_RE.test(String(data.version ?? ""))) errors.push(`${pfx}: version must be semver (x.y.z)`);
  if (!data.author || typeof data.author.name !== "string" || !data.author.name.trim()) {
    errors.push(`${pfx}: author.name is required`);
  }
  if (data.author?.url && !String(data.author.url).startsWith("https://")) {
    errors.push(`${pfx}: author.url must start with https://`);
  }
  if (!ALLOWED_LICENSES.has(data.license)) {
    errors.push(`${pfx}: license "${data.license}" is not in allowed AGPL-compatible list`);
  }
  if (typeof data.description !== "string" || data.description.length < 6) {
    errors.push(`${pfx}: description too short`);
  }
  if (typeof data.descriptionZh !== "string" || data.descriptionZh.length < 4) {
    errors.push(`${pfx}: descriptionZh too short`);
  }
  if (!Array.isArray(data.tags) || data.tags.length < 1 || data.tags.length > 8) {
    errors.push(`${pfx}: tags must be an array of 1..8 lowercase tags`);
  }
  if (!Array.isArray(data.modes) || data.modes.length < 1 || !data.modes.every((m) => m === "light" || m === "dark")) {
    errors.push(`${pfx}: modes must contain "light" and/or "dark"`);
  }
  if (!data.modes?.includes(data.defaultMode)) {
    errors.push(`${pfx}: defaultMode "${data.defaultMode}" must be in modes`);
  }

  for (const mode of data.modes ?? []) {
    const pv = data.preview?.[mode];
    if (!pv) {
      errors.push(`${pfx}: missing preview.${mode}`);
    } else {
      for (const k of ["page", "surface", "primary", "ink", "accent"]) {
        if (!HEX_RE.test(String(pv[k] ?? ""))) {
          errors.push(`${pfx}: preview.${mode}.${k} must be hex color`);
        }
      }
    }

    const variant = data.variants?.[mode];
    if (!variant || typeof variant !== "object") {
      errors.push(`${pfx}: missing variants.${mode}`);
      continue;
    }

    const tokens = variant.tokens ?? {};
    for (const key of REQUIRED_TOKENS) {
      if (!(key in tokens)) {
        errors.push(`${pfx}: variants.${mode}.tokens missing required key "${key}"`);
      }
    }
    for (const [k, v] of Object.entries(tokens)) {
      if (!ALLOWED_TOKENS.has(k)) {
        errors.push(`${pfx}: variants.${mode}.tokens contains unknown key "${k}"`);
      } else {
        assertCssSafe(v, `${pfx}: variants.${mode}.tokens.${k}`, errors);
      }
    }

    const term = variant.terminal ?? {};
    for (const key of REQUIRED_TERMINAL_KEYS) {
      if (!(key in term)) {
        errors.push(`${pfx}: variants.${mode}.terminal missing required key "${key}"`);
      }
    }
    for (const [k, v] of Object.entries(term)) {
      if (!REQUIRED_TERMINAL_KEYS.includes(k)) {
        errors.push(`${pfx}: variants.${mode}.terminal contains unknown key "${k}"`);
      } else {
        assertCssSafe(v, `${pfx}: variants.${mode}.terminal.${k}`, errors);
      }
    }

    // WCAG contrast checks
    const inkOnSurface = contrastRatio(tokens.ink, tokens.surface);
    if (inkOnSurface !== null && inkOnSurface < 4.5) {
      errors.push(`${pfx}: variants.${mode} contrast(ink, surface) = ${inkOnSurface.toFixed(2)} < 4.5`);
    }
    const inkOnPage = contrastRatio(tokens.ink, tokens.page);
    if (inkOnPage !== null && inkOnPage < 4.5) {
      errors.push(`${pfx}: variants.${mode} contrast(ink, page) = ${inkOnPage.toFixed(2)} < 4.5`);
    }
    const mutedOnSurface = contrastRatio(tokens.muted, tokens.surface);
    if (mutedOnSurface !== null && mutedOnSurface < 3.0) {
      errors.push(`${pfx}: variants.${mode} contrast(muted, surface) = ${mutedOnSurface.toFixed(2)} < 3.0`);
    }
    const termContrast = contrastRatio(term.foreground, term.background);
    if (termContrast !== null && termContrast < 4.5) {
      errors.push(`${pfx}: variants.${mode} contrast(terminal.fg, terminal.bg) = ${termContrast.toFixed(2)} < 4.5`);
    }
  }

  computed.set(data.id, {
    path: `themes/${dir}/theme.json`,
    sha256: sha256File(filePath),
    version: data.version,
  });
}

if (!existsSync(REGISTRY_PATH)) {
  errors.push("registry.json is missing — run `npm run build:registry`");
} else {
  const reg = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
  if (reg.schemaVersion !== 1) errors.push("registry.json: schemaVersion must be 1");
  if (!Array.isArray(reg.themes)) {
    errors.push("registry.json: themes must be an array");
  } else {
    if (reg.themes.length !== computed.size) {
      errors.push(`registry.json: lists ${reg.themes.length} themes, found ${computed.size} on disk`);
    }
    for (const item of reg.themes) {
      const actual = computed.get(item.id);
      if (!actual) {
        errors.push(`registry.json: references unknown theme "${item.id}"`);
        continue;
      }
      if (item.path !== actual.path) errors.push(`registry.json: path mismatch for "${item.id}"`);
      if (item.sha256 !== actual.sha256) errors.push(`registry.json: stale sha256 for "${item.id}" — run \`npm run build:registry\``);
      if (item.version !== actual.version) errors.push(`registry.json: stale version for "${item.id}"`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Validation FAILED (${errors.length} error${errors.length === 1 ? "" : "s"}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`OK: validated ${computed.size} theme packs and registry.json (schema + CSS safety + WCAG contrast + SHA-256).`);
