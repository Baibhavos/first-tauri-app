# Local persistence (Part D)

Schema lives in `schema.sql`. Runtime read/write is implemented in Rust:

- [`../src-tauri/src/db.rs`](../src-tauri/src/db.rs) — connection init, schema migration, CRUD helpers
- [`../src-tauri/src/lib.rs`](../src-tauri/src/lib.rs) — Tauri commands exposed to the frontend

## Tauri commands

| Command | Purpose |
| --- | --- |
| `list_tags_cmd` | Return all tags |
| `create_tag_cmd` | Insert a named tag |
| `delete_tag_cmd` | Delete a tag (cascades assignments) |
| `list_item_tags_cmd` | Return all item↔tag assignments |
| `assign_tag_cmd` | Assign a tag to an item |
| `remove_tag_cmd` | Remove a tag from an item |

Sample design assets are hardcoded in the frontend; only tags and assignments are persisted.
