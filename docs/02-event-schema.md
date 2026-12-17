# 02 — Event Store Schema

## Core `events` Table (Append-Only)
Never `UPDATE` or `DELETE` rows in this table.

```sql
CREATE TABLE IF NOT EXISTS events (
    seq             INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id        TEXT NOT NULL UNIQUE,      -- UUIDv7
    stream_id       TEXT NOT NULL,             -- e.g. "entity:<uuid>", "link:<uuid>", "habit:<uuid>"
    event_type      TEXT NOT NULL,             -- e.g. "EntityCreated", "TaskCompleted"
    payload_json    TEXT NOT NULL,             -- Versioned JSON payload
    schema_version  INTEGER NOT NULL DEFAULT 1,
    hlc_timestamp   TEXT NOT NULL,             -- Hybrid Logical Clock for deterministic ordering
    device_id       TEXT NOT NULL,             -- Originating device UUID
    created_at      TEXT NOT NULL              -- UTC ISO-8601
);

CREATE INDEX IF NOT EXISTS idx_events_stream ON events(stream_id, seq);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_events_hlc ON events(hlc_timestamp);
Core Event Naming Convention
Use past-tense, domain-agnostic names:

Entities: EntityCreated, EntityUpdated, EntityArchived, EntityTagged

Knowledge Graph: LinkCreated, LinkRemoved

Tasks: TaskStatusChanged, TaskDueDateSet

Study / Flashcards: FlashcardCreated, FlashcardReviewed

Habits: HabitLogged, HabitScheduleUpdated

System / Sync: SyncCheckpointRecorded

Projection Replay Rule
Every projection table is disposable and rebuildable.

Running rebuild_projections() drops/clears projection tables and replays SELECT * FROM events ORDER BY hlc_timestamp ASC, event_id ASC.

Replaying the same event twice must be a safe no-op (idempotent).