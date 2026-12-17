pub mod hlc;

use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::projections;
use hlc::HlcClock;

/// Immutable domain events persisted in the SQLite Event Store.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub enum DomainEvent {
    /// M0 Spine heartbeat event proving the end-to-end Event Store + Projection flow.
    SystemPinged(SystemPingedPayload),
}

/// Versioned payload for `DomainEvent::SystemPinged`.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SystemPingedPayload {
    pub source: String,
}

/// Persisted row representation in the append-only `events` table.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StoredEvent {
    pub seq: i64,
    pub event_id: String,
    pub stream_id: String,
    pub event_type: String,
    pub payload_json: String,
    pub schema_version: i64,
    pub hlc_timestamp: String,
    pub device_id: String,
    pub created_at: String,
}

impl DomainEvent {
    /// Canonical past-tense event type name stored in `events.event_type`.
    pub fn event_type(&self) -> &'static str {
        match self {
            DomainEvent::SystemPinged(_) => "SystemPinged",
        }
    }

    /// Logical stream identifier stored in `events.stream_id`.
    pub fn stream_id(&self) -> &'static str {
        match self {
            DomainEvent::SystemPinged(_) => "system:spine",
        }
    }

    /// Payload schema version for forward-compatible deserialization.
    pub fn schema_version(&self) -> i64 {
        match self {
            DomainEvent::SystemPinged(_) => 1,
        }
    }

    /// Serializes the event payload to JSON.
    pub fn to_payload_json(&self) -> AppResult<String> {
        let json = match self {
            DomainEvent::SystemPinged(payload) => serde_json::to_string(payload)?,
        };
        Ok(json)
    }

    /// Reconstructs a `DomainEvent` from stored `event_type` and `payload_json`.
    pub fn from_stored(event_type: &str, payload_json: &str) -> AppResult<Self> {
        match event_type {
            "SystemPinged" => {
                let payload: SystemPingedPayload = serde_json::from_str(payload_json)?;
                Ok(DomainEvent::SystemPinged(payload))
            }
            other => Err(AppError::InvalidState(format!(
                "unknown event_type in store: {other}"
            ))),
        }
    }
}

/// Appends an immutable event to `events` and updates projections in a single SQLite transaction.
pub fn append_event(
    conn: &mut Connection,
    clock: &mut HlcClock,
    event: &DomainEvent,
) -> AppResult<StoredEvent> {
    let event_id = Uuid::now_v7().to_string();
    let stream_id = event.stream_id().to_string();
    let event_type = event.event_type().to_string();
    let payload_json = event.to_payload_json()?;
    let schema_version = event.schema_version();
    let stamp = clock.tick()?;
    let device_id = clock.device_id().to_string();

    let tx = conn.transaction()?;

    tx.execute(
        "INSERT INTO events (
            event_id,
            stream_id,
            event_type,
            payload_json,
            schema_version,
            hlc_timestamp,
            device_id,
            created_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            event_id,
            stream_id,
            event_type,
            payload_json,
            schema_version,
            stamp.hlc_timestamp,
            device_id,
            stamp.created_at,
        ],
    )?;

    let seq = tx.last_insert_rowid();
    let stored = StoredEvent {
        seq,
        event_id,
        stream_id,
        event_type,
        payload_json,
        schema_version,
        hlc_timestamp: stamp.hlc_timestamp,
        device_id,
        created_at: stamp.created_at,
    };

    projections::apply_event(&tx, &stored)?;
    tx.commit()?;

    Ok(stored)
}
