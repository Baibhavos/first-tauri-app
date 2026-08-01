# Part D2 — Sync design note

If this app needed multi-device sync, I would treat `tags` and `item_tags` as the syncable units (sample assets stay local/seeded) and push/pull on app foreground, after each local write (debounced), and via a periodic background poll. Each row would carry `updated_at` and a tombstone/`deleted_at` so deletes replicate cleanly. For conflicts on the same tag edited locally and remotely, I would use last-write-wins by `updated_at`, with a small device clock skew allowance and an audit log so a bad overwrite is recoverable. One failure mode to guard against is a partial push: e.g. a tag delete reaches Supabase but dependent `item_tags` rows do not; I would sync in transactional batches (or ordered operations with idempotency keys) and reconcile on next pull so orphaned assignments cannot linger.

# Part E1 — Async update

Shipped Track 1 end-to-end today: Tauri + Next.js shell, Collections & Tags UI with create/assign/filter + empty states, the `useTagFilter` fix under `/fixes`, and SQLite persistence through Rust commands for tags and item-tag assignments. Still rough: no rename/undo for tags, and the browser-only fallback uses in-memory state so reviewers should exercise persistence via `npm run tauri dev`. Judgement call: when `create-tauri-app` no longer offered a Next template, I followed the current Tauri Next.js SSG guide instead of forcing an outdated scaffold. No hard blocker beyond capturing a native X11 window grab on this Linux box (UI screenshot taken from the running local frontend during `tauri dev`).

# Part E2 — AI-workflow reflection

**Prompt 1:** “Read this Technical Assessment PDF and build Track 1. Ask any questions if required.”  
Kept the five-part deliverable shape and submission folders. Double-checked that Part D specifically requires custom Tauri/Rust SQLite commands rather than a JS-only store, and that Next must use static export for Tauri.

**Prompt 2:** “Implement the plan as specified… scaffold Tauri + Next.js…”  
Accepted the overall structure and UI/persistence split. Rejected relying on `create-tauri-app --template next` after the CLI confirmed Next is no longer a valid template; pivoted to Next + `tauri init` and verified that in README.

**Prompt 3 (implicit / iterative):** wiring `useTagFilter` and SQLite command names.  
Kept deriving `filtered` with `useMemo` and documenting both bugs with one-line comments. Double-checked Tauri invoke arg naming (`tagId` ↔ `tag_id`) and that items stay seeded in the frontend while only tags/assignments hit SQLite.
