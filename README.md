# Herdr Pocket Extensions

Official Extensions Marketplace repository (themes & optional downloadable plugins) for [Herdr Pocket](https://github.com/Crosery/herdr-pocket) across Desktop, H5, HarmonyOS NEXT, Android, and iOS.

[简体中文说明](./README.zh-CN.md) · [Theme Authoring Guide](./docs/THEME_AUTHORING.md) · [Theme Schema v1](./schema/theme-pack.v1.schema.json) · [Plugin Schema v1](./schema/plugin-pack.v1.schema.json)

## Marketplace Source URL

Herdr Pocket connects to this repository automatically as its default Extensions Marketplace source:

```text
https://raw.githubusercontent.com/Crosery/herdr-pocket-extensions/main/extensions.json
```

Legacy theme-only clients (`v0.2.67`–`v0.2.69`) remain 100% supported via `registry.json` and automatic GitHub repository redirects.

## Structure

- `themes/<id>/theme.json` + `README.md` — **28 dual-mode theme packs** (light + dark + terminal palette; colors only, never mutates user fonts).
- `plugins/<id>/plugin.json` + `README.md` — **13 optional declarative plugin packs** (capability bindings, Webhook notification presets, and custom `/` slash-command prompt packs).
- `extensions.json` — unified Extensions Marketplace v1 index with SHA-256 digests.
- `registry.json` — backward-compatible Theme Store v1 index.

## Validate Locally

```bash
npm run build:registry
npm run validate
```
