use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::Mutex;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Tag {
    pub id: String,
    pub name: String,
    pub created_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ItemTagAssignment {
    pub item_id: String,
    pub tag_id: String,
}

pub struct DbState(pub Mutex<Connection>);

pub fn init_db(path: &PathBuf) -> Result<Connection, String> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }

    let conn = Connection::open(path).map_err(|e| e.to_string())?;
    conn.execute_batch(
        r#"
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS tags (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT UNIQUE NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS item_tags (
            item_id TEXT NOT NULL,
            tag_id TEXT NOT NULL,
            PRIMARY KEY (item_id, tag_id),
            FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
        );
        "#,
    )
    .map_err(|e| e.to_string())?;

    Ok(conn)
}

pub fn list_tags(conn: &Connection) -> Result<Vec<Tag>, String> {
    let mut stmt = conn
        .prepare("SELECT id, name, created_at FROM tags ORDER BY created_at ASC, name ASC")
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map([], |row| {
            Ok(Tag {
                id: row.get(0)?,
                name: row.get(1)?,
                created_at: row.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut tags = Vec::new();
    for row in rows {
        tags.push(row.map_err(|e| e.to_string())?);
    }
    Ok(tags)
}

pub fn create_tag(conn: &Connection, name: &str) -> Result<Tag, String> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err("Tag name cannot be empty".into());
    }

    let tag = Tag {
        id: uuid::Uuid::new_v4().to_string(),
        name: trimmed.to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
    };

    conn.execute(
        "INSERT INTO tags (id, name, created_at) VALUES (?1, ?2, ?3)",
        params![tag.id, tag.name, tag.created_at],
    )
    .map_err(|e| {
        if e.to_string().contains("UNIQUE") {
            "A tag with that name already exists".into()
        } else {
            e.to_string()
        }
    })?;

    Ok(tag)
}

pub fn delete_tag(conn: &Connection, tag_id: &str) -> Result<(), String> {
    conn.execute("DELETE FROM tags WHERE id = ?1", params![tag_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn list_item_tags(conn: &Connection) -> Result<Vec<ItemTagAssignment>, String> {
    let mut stmt = conn
        .prepare("SELECT item_id, tag_id FROM item_tags ORDER BY item_id, tag_id")
        .map_err(|e| e.to_string())?;

    let rows = stmt
        .query_map([], |row| {
            Ok(ItemTagAssignment {
                item_id: row.get(0)?,
                tag_id: row.get(1)?,
            })
        })
        .map_err(|e| e.to_string())?;

    let mut assignments = Vec::new();
    for row in rows {
        assignments.push(row.map_err(|e| e.to_string())?);
    }
    Ok(assignments)
}

pub fn assign_tag(conn: &Connection, item_id: &str, tag_id: &str) -> Result<(), String> {
    conn.execute(
        "INSERT OR IGNORE INTO item_tags (item_id, tag_id) VALUES (?1, ?2)",
        params![item_id, tag_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn remove_tag(conn: &Connection, item_id: &str, tag_id: &str) -> Result<(), String> {
    conn.execute(
        "DELETE FROM item_tags WHERE item_id = ?1 AND tag_id = ?2",
        params![item_id, tag_id],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}
