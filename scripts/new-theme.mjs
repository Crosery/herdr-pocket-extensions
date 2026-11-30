#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const id = (process.argv[2] || "").trim().toLowerCase();

if (!/^[a-z0-9][a-z0-9-]{1,47}$/.test(id)) {
  console.error("Usage: npm run new -- <theme-id>   (lowercase letters, digits, hyphens; 2..48 chars)");
  process.exit(1);
}

const targetDir = join(ROOT, "themes", id);
if (existsSync(targetDir)) {
  console.error(`Theme already exists: themes/${id}`);
  process.exit(1);
}

const base = JSON.parse(readFileSync(join(ROOT, "themes", "minimal-white", "theme.json"), "utf8"));
const title = id
  .split("-")
  .map((s) => s.slice(0, 1).toUpperCase() + s.slice(1))
  .join(" ");

const next = {
  ...base,
  id,
  name: title,
  nameZh: title,
  version: "1.0.0",
  author: { name: "Your Name", url: "https://github.com/your-handle" },
  description: `Custom Herdr Pocket theme pack: ${title}.`,
  descriptionZh: `自定义 Herdr Pocket 主题包：${title}。`,
  tags: ["custom"],
};

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "theme.json"), JSON.stringify(next, null, 2) + "\n", "utf8");
writeFileSync(
  join(targetDir, "README.md"),
  `# ${title} (\`${id}\`)\n\nCustom theme pack for Herdr Pocket.\n\n## Test locally\n\n1. Edit \`themes/${id}/theme.json\`.\n2. Run \`npm run build:registry && npm run validate\`.\n3. In Herdr Pocket, open **设置 → 外观 → 导入本地主题 JSON** and pick \`themes/${id}/theme.json\`.\n`,
  "utf8",
);

console.log(`Created themes/${id}/theme.json. Next: edit tokens, then run \`npm run build:registry && npm run validate\`.`);
