---
trigger: glob
globs: "src-tauri/**/*.rs, **/*.sql"
---

# Rust Core & SQLite Event Store Rules

1. **Append-Only Event Store:** Never `UPDATE` or `DELETE` rows in the `events` table. All state changes are new immutable events.
2. **SQLite Configuration:** Always enable `PRAGMA journal_mode = WAL;` and `PRAGMA foreign_keys = ON;` on connection open.
3. **Deterministic Projections:** Projection handlers must be pure and idempotent. Replaying the `events` table from scratch must reproduce the exact same read-model tables.
4. **Error Handling:** Use `thiserror` for structured domain/storage errors and return `Result<T, String>` (or a serializable error enum) at the Tauri command boundary. Never use `.unwrap()` or `.expect()` in production code (allowed in `#[cfg(test)]` only).
5. **Timestamps & Ordering:** Attach a Hybrid Logical Clock (HLC) or UTC ISO-8601 timestamp plus `device_id` to every event so M4 LAN sync works without schema rewrites.
6. **Testing:** Every new event type and projection must include a Rust unit test verifying event append, projection update, and full replay.