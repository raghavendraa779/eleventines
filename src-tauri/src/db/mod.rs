use std::fs;
use std::path::Path;

use rusqlite::{Connection, OptionalExtension};
use uuid::Uuid;

use crate::error::AppResult;
use crate::projections;

/// Opens a file-backed SQLite connection, configures WAL mode and foreign keys,
/// and initializes the Event Store and projection schemas.
pub fn open_connection(path: &Path) -> AppResult<Connection> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }

    let conn = Connection::open(path)?;
    configure_connection(&conn)?;
    initialize_schema(&conn)?;
    Ok(conn)
}

/// Opens an in-memory SQLite connection for isolated unit tests.
#[cfg(test)]
pub fn open_in_memory() -> AppResult<Connection> {
    let conn = Connection::open_in_memory()?;
    configure_connection(&conn)?;
    initialize_schema(&conn)?;
    Ok(conn)
}

/// Applies required SQLite pragmas on every connection open.
pub fn configure_connection(conn: &Connection) -> AppResult<()> {
    conn.execute_batch(
        "PRAGMA journal_mode = WAL;
         PRAGMA foreign_keys = ON;",
    )?;
    Ok(())
}

/// Creates the append-only `events` table, device metadata table, and projection tables.
pub fn initialize_schema(conn: &Connection) -> AppResult<()> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS events (
            seq             INTEGER PRIMARY KEY AUTOINCREMENT,
            event_id        TEXT NOT NULL UNIQUE,
            stream_id       TEXT NOT NULL,
            event_type      TEXT NOT NULL,
            payload_json    TEXT NOT NULL,
            schema_version  INTEGER NOT NULL DEFAULT 1,
            hlc_timestamp   TEXT NOT NULL,
            device_id       TEXT NOT NULL,
            created_at      TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_events_stream ON events(stream_id, seq);
        CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
        CREATE INDEX IF NOT EXISTS idx_events_hlc ON events(hlc_timestamp);

        CREATE TABLE IF NOT EXISTS device_meta (
            id          INTEGER PRIMARY KEY CHECK (id = 1),
            device_id   TEXT NOT NULL
        );",
    )?;

    projections::ensure_projection_tables(conn)?;
    Ok(())
}

/// Reads the persisted local device UUID or creates and stores one on first run.
pub fn get_or_create_device_id(conn: &Connection) -> AppResult<String> {
    let existing: Option<String> = conn
        .query_row(
            "SELECT device_id FROM device_meta WHERE id = 1",
            [],
            |row| row.get(0),
        )
        .optional()?;

    if let Some(device_id) = existing {
        return Ok(device_id);
    }

    let generated = Uuid::new_v4().to_string();
    conn.execute(
        "INSERT INTO device_meta (id, device_id) VALUES (1, ?1)",
        [&generated],
    )?;
    Ok(generated)
}

/// Returns the latest HLC timestamp recorded in `events`, if any.
pub fn latest_hlc_timestamp(conn: &Connection) -> AppResult<Option<String>> {
    let latest: Option<String> = conn
        .query_row(
            "SELECT hlc_timestamp FROM events ORDER BY hlc_timestamp DESC, event_id DESC LIMIT 1",
            [],
            |row| row.get(0),
        )
        .optional()?;
    Ok(latest)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn configures_wal_mode_and_foreign_keys_on_file_db() {
        let temp_dir = std::env::temp_dir().join(format!("eleventines_test_{}", Uuid::new_v4()));
        let db_path = temp_dir.join("test.db");

        let conn = open_connection(&db_path).expect("open file-backed db");

        let journal_mode: String = conn
            .query_row("PRAGMA journal_mode;", [], |row| row.get(0))
            .expect("read journal_mode");
        let foreign_keys: i64 = conn
            .query_row("PRAGMA foreign_keys;", [], |row| row.get(0))
            .expect("read foreign_keys");

        assert_eq!(journal_mode.to_lowercase(), "wal");
        assert_eq!(foreign_keys, 1);

        drop(conn);
        let _ = fs::remove_dir_all(&temp_dir);
    }

    #[test]
    fn persists_single_device_id_across_reads() {
        let conn = open_in_memory().expect("open in-memory db");
        let first = get_or_create_device_id(&conn).expect("create device id");
        let second = get_or_create_device_id(&conn).expect("read existing device id");
        assert_eq!(first, second);
    }
}
