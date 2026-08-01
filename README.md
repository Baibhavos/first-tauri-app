# Opvia Asset Library — Track 1 Assessment

## Track choice

**Track 1 — Web & Desktop (TypeScript, React, Next.js, Tauri).**

I chose Track 1 because day-to-day shipping for this role is expected across a Tauri desktop shell and a Next.js web surface, and TypeScript/React is my strongest path for end-to-end feature work with a thin Rust persistence layer.

> Note: `create-tauri-app@latest` no longer ships a Next.js template, so this project follows the current [Tauri Next.js guide](https://v2.tauri.app/start/frontend/nextjs/): scaffold Next.js (App Router + TypeScript), then `tauri init` with static export (`output: 'export'`) and `frontendDist: ../out`.

## Part A screenshot

Running desktop app / Asset Library UI (`npm run tauri dev`):

![Opvia Asset Library running](./screenshot.png)

## Requirements

- Node.js 20+ and npm
- Rust toolchain (`rustc` / `cargo`)
- Tauri system dependencies for your OS  
  - macOS: Xcode Command Line Tools  
  - Linux: WebKitGTK / GTK (see [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/))

## Install & run

```bash
npm install
npm run tauri dev
```

This starts the Next.js dev server and opens the Opvia desktop window.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Frontend only in the browser (in-memory persistence fallback) |
| `npm run tauri dev` | Full desktop app with SQLite persistence |
| `npm run build` | Static export to `out/` |
| `npm run tauri build` | Production desktop bundle |

## What’s in the submission

| Path | Contents |
| --- | --- |
| [`src/`](./src) | Collections & Tags feature (UI, hook, persistence client) |
| [`src-tauri/`](./src-tauri) | Tauri + Rust SQLite commands |
| [`fixes/`](./fixes) | Corrected `useTagFilter` with one-line bug comments |
| [`data/`](./data) | SQLite schema + persistence notes |
| [`write_up.md`](./write_up.md) | Sync design note, async update, AI-workflow reflection |
| [`screenshot.png`](./screenshot.png) | Part A running app screenshot |

## Feature summary

- 18 hardcoded color-swatch “assets”
- Create / delete named tags
- Assign / remove multiple tags per asset
- Filter by selected tag (or show all)
- Empty states for no tags and no filter matches
- Local SQLite persistence for tags and assignments via Tauri commands

## With more time

- Soft-delete + undo for tags, and rename support
- Optimistic UI updates before SQLite round-trips settle
- Automated tests for the filter hook and Rust DB helpers
- A thin sync queue prototype against Supabase matching the design note in `write_up.md`
- Polish keyboard navigation and denser grid layouts for large libraries
