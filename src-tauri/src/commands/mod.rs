use std::sync::Mutex;

use rusqlite::Connection;
use tauri::State;

use crate::error::{AppError, AppResult};
use crate::events::hlc::HlcClock;
use crate::events::{append_event, DomainEvent, SystemPingedPayload};
use crate::projections::{self, SpineStats};

/// Shared SQLite Event Store and HLC state managed by Tauri.
pub struct StoreState {
    pub conn: Connection,
    pub clock: HlcClock,
}

/// Thread-safe Tauri managed state wrapper.
pub struct AppState {
    store: Mutex<StoreState>,
}

impl AppState {
    pub fn new(conn: Connection, clock: HlcClock) -> Self {
        Self {
            store: Mutex::new(StoreState { conn, clock }),
        }
    }

    fn with_store<F, T>(&self, f: F) -> AppResult<T>
    where
        F: FnOnce(&mut StoreState) -> AppResult<T>,
    {
        let mut guard = self
            .store
            .lock()
            .map_err(|_| AppError::LockPoisoned("event store mutex poisoned".to_string()))?;
        f(&mut guard)
    }
}

/// Reads the live Spine event count and last ping metadata from the SQLite projection.
#[tauri::command]
pub fn get_event_count(state: State<'_, AppState>) -> Result<SpineStats, String> {
    state
        .with_store(|store| projections::get_spine_stats(&store.conn))
        .map_err(String::from)
}

/// Appends a `SystemPinged` event to the SQLite Event Store and returns the updated projection.
#[tauri::command]
pub fn record_system_ping(
    state: State<'_, AppState>,
    source: Option<String>,
) -> Result<SpineStats, String> {
    let ping_source = source
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "manual".to_string());

    state
        .with_store(|store| {
            append_event(
                &mut store.conn,
                &mut store.clock,
                &DomainEvent::SystemPinged(SystemPingedPayload {
                    source: ping_source,
                }),
            )?;
            projections::get_spine_stats(&store.conn)
        })
        .map_err(String::from)
}
