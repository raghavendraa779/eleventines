pub mod commands;
pub mod db;
pub mod error;
pub mod events;
pub mod projections;

use tauri::Manager;

use crate::commands::AppState;
use crate::error::AppResult;
use crate::events::hlc::HlcClock;
use crate::events::{append_event, DomainEvent, SystemPingedPayload};

fn initialize_store(app: &tauri::App) -> AppResult<AppState> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| crate::error::AppError::InvalidState(format!("resolve app_data_dir: {e}")))?;
    let db_path = app_data_dir.join("eleventines.db");

    let mut conn = db::open_connection(&db_path)?;
    let device_id = db::get_or_create_device_id(&conn)?;
    let latest_hlc = db::latest_hlc_timestamp(&conn)?;
    let mut clock = HlcClock::from_latest(device_id, latest_hlc.as_deref())?;

    append_event(
        &mut conn,
        &mut clock,
        &DomainEvent::SystemPinged(SystemPingedPayload {
            source: "boot".to_string(),
        }),
    )?;

    Ok(AppState::new(conn, clock))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let state = initialize_store(app)?;
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_event_count,
            commands::record_system_ping
        ])
        .run(tauri::generate_context!())
        .unwrap_or_else(|err| {
            eprintln!("error while running Eleventines Tauri application: {err}");
        });
}
