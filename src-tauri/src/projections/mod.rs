use rusqlite::{params, Connection};
use serde::Serialize;

use crate::error::AppResult;
use crate::events::{DomainEvent, StoredEvent};

/// Read-model summary returned from the `spine_stats` projection.
#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SpineStats {
    pub event_count: i64,
    pub last_hlc_timestamp: Option<String>,
    pub last_ping_source: Option<String>,
    pub last_ping_at: Option<String>,
}

/// Ensures M0 projection tables exist in SQLite.
pub fn ensure_projection_tables(conn: &Connection) -> AppResult<()> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS system_pings (
            event_id      TEXT PRIMARY KEY,
            stream_id     TEXT NOT NULL,
            source        TEXT NOT NULL,
            hlc_timestamp TEXT NOT NULL,
            created_at    TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS spine_stats (
            id                  INTEGER PRIMARY KEY CHECK (id = 1),
            event_count         INTEGER NOT NULL DEFAULT 0,
            last_hlc_timestamp  TEXT,
            last_ping_source    TEXT,
            last_ping_at        TEXT
        );

        INSERT OR IGNORE INTO spine_stats (id, event_count) VALUES (1, 0);",
    )?;
    Ok(())
}

/// Idempotently applies a single stored event to the materialized projection tables.
pub fn apply_event(conn: &Connection, stored: &StoredEvent) -> AppResult<()> {
    let event = DomainEvent::from_stored(&stored.event_type, &stored.payload_json)?;

    match event {
        DomainEvent::SystemPinged(payload) => {
            let inserted = conn.execute(
                "INSERT OR IGNORE INTO system_pings (
                    event_id,
                    stream_id,
                    source,
                    hlc_timestamp,
                    created_at
                ) VALUES (?1, ?2, ?3, ?4, ?5)",
                params![
                    stored.event_id,
                    stored.stream_id,
                    payload.source,
                    stored.hlc_timestamp,
                    stored.created_at,
                ],
            )?;

            if inserted > 0 {
                conn.execute(
                    "UPDATE spine_stats
                     SET event_count = (SELECT COUNT(*) FROM system_pings),
                         last_hlc_timestamp = ?1,
                         last_ping_source = ?2,
                         last_ping_at = ?3
                     WHERE id = 1",
                    params![stored.hlc_timestamp, payload.source, stored.created_at],
                )?;
            }
        }
    }

    Ok(())
}

/// Clears all projection tables and deterministically replays the `events` log.
pub fn rebuild_projections(conn: &mut Connection) -> AppResult<()> {
    let tx = conn.transaction()?;

    tx.execute("DELETE FROM system_pings", [])?;
    tx.execute(
        "UPDATE spine_stats
         SET event_count = 0,
             last_hlc_timestamp = NULL,
             last_ping_source = NULL,
             last_ping_at = NULL
         WHERE id = 1",
        [],
    )?;

    let events: Vec<StoredEvent> = {
        let mut stmt = tx.prepare(
            "SELECT
                seq,
                event_id,
                stream_id,
                event_type,
                payload_json,
                schema_version,
                hlc_timestamp,
                device_id,
                created_at
             FROM events
             ORDER BY hlc_timestamp ASC, event_id ASC",
        )?;

        let rows = stmt.query_map([], |row| {
            Ok(StoredEvent {
                seq: row.get(0)?,
                event_id: row.get(1)?,
                stream_id: row.get(2)?,
                event_type: row.get(3)?,
                payload_json: row.get(4)?,
                schema_version: row.get(5)?,
                hlc_timestamp: row.get(6)?,
                device_id: row.get(7)?,
                created_at: row.get(8)?,
            })
        })?;

        rows.collect::<Result<Vec<_>, _>>()?
    };

    for stored in &events {
        apply_event(&tx, stored)?;
    }

    tx.commit()?;
    Ok(())
}

/// Queries the current `spine_stats` projection.
pub fn get_spine_stats(conn: &Connection) -> AppResult<SpineStats> {
    let stats = conn.query_row(
        "SELECT event_count, last_hlc_timestamp, last_ping_source, last_ping_at
         FROM spine_stats
         WHERE id = 1",
        [],
        |row| {
            Ok(SpineStats {
                event_count: row.get(0)?,
                last_hlc_timestamp: row.get(1)?,
                last_ping_source: row.get(2)?,
                last_ping_at: row.get(3)?,
            })
        },
    )?;

    Ok(stats)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db;
    use crate::events::hlc::HlcClock;
    use crate::events::{append_event, SystemPingedPayload};

    #[test]
    fn appends_event_updates_projection_and_replays_identically() {
        let mut conn = db::open_in_memory().expect("open in-memory db");
        let device_id = db::get_or_create_device_id(&conn).expect("device id");
        let mut clock = HlcClock::from_latest(device_id, None).expect("clock");

        let e1 = append_event(
            &mut conn,
            &mut clock,
            &DomainEvent::SystemPinged(SystemPingedPayload {
                source: "boot".to_string(),
            }),
        )
        .expect("append boot ping");

        let e2 = append_event(
            &mut conn,
            &mut clock,
            &DomainEvent::SystemPinged(SystemPingedPayload {
                source: "manual".to_string(),
            }),
        )
        .expect("append manual ping");

        assert_eq!(e1.event_type, "SystemPinged");
        assert_eq!(e2.stream_id, "system:spine");

        let before_replay = get_spine_stats(&conn).expect("read stats before replay");
        assert_eq!(before_replay.event_count, 2);
        assert_eq!(before_replay.last_ping_source.as_deref(), Some("manual"));
        assert_eq!(
            before_replay.last_hlc_timestamp.as_deref(),
            Some(e2.hlc_timestamp.as_str())
        );

        // Duplicate apply_event call must be a strict no-op.
        apply_event(&conn, &e1).expect("duplicate apply should be idempotent");
        let after_duplicate = get_spine_stats(&conn).expect("read stats after duplicate");
        assert_eq!(after_duplicate, before_replay);

        // Clear projections and verify full replay reproduces identical state.
        rebuild_projections(&mut conn).expect("rebuild projections");
        let after_replay = get_spine_stats(&conn).expect("read stats after replay");
        assert_eq!(after_replay, before_replay);
    }
}
