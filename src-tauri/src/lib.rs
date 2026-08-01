mod db;

use db::{assign_tag, create_tag, delete_tag, init_db, list_item_tags, list_tags, remove_tag, DbState, ItemTagAssignment, Tag};
use std::sync::Mutex;
use tauri::Manager;

#[tauri::command]
fn list_tags_cmd(state: tauri::State<'_, DbState>) -> Result<Vec<Tag>, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    list_tags(&conn)
}

#[tauri::command]
fn create_tag_cmd(state: tauri::State<'_, DbState>, name: String) -> Result<Tag, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    create_tag(&conn, &name)
}

#[tauri::command]
fn delete_tag_cmd(state: tauri::State<'_, DbState>, tag_id: String) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    delete_tag(&conn, &tag_id)
}

#[tauri::command]
fn list_item_tags_cmd(state: tauri::State<'_, DbState>) -> Result<Vec<ItemTagAssignment>, String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    list_item_tags(&conn)
}

#[tauri::command]
fn assign_tag_cmd(
    state: tauri::State<'_, DbState>,
    item_id: String,
    tag_id: String,
) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    assign_tag(&conn, &item_id, &tag_id)
}

#[tauri::command]
fn remove_tag_cmd(
    state: tauri::State<'_, DbState>,
    item_id: String,
    tag_id: String,
) -> Result<(), String> {
    let conn = state.0.lock().map_err(|e| e.to_string())?;
    remove_tag(&conn, &item_id, &tag_id)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|e| e.to_string())?;
            let db_path = data_dir.join("opvia.db");
            let conn = init_db(&db_path)?;
            app.manage(DbState(Mutex::new(conn)));

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            list_tags_cmd,
            create_tag_cmd,
            delete_tag_cmd,
            list_item_tags_cmd,
            assign_tag_cmd,
            remove_tag_cmd
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
