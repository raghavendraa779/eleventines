# 01 — Architecture

## Core Principles
1. **Local-First & Offline-First:** All data lives on the user's device in SQLite. Zero mandatory cloud accounts, servers, or telemetry.
2. **Event Sourcing + CQRS:**
   - **Write path:** UI dispatches a typed Tauri command -> Rust validates -> appends an immutable event to the `events` table -> updates materialized read-model projections in the same transaction.
   - **Read path:** UI queries materialized projection tables via typed Tauri commands.
3. **Strict IPC Boundary:** React 19 (`src/`) never accesses SQLite or the filesystem directly. Every interaction flows through `src/lib/ipc.ts` -> Rust `#[tauri::command]`.
4. **Sync-Ready by Design:** Every event carries a `device_id` and Hybrid Logical Clock (`hlc_timestamp`) so Desktop ↔ Android LAN sync (M4) exchanges event deltas without schema rewrites.

## System Layers
- **Presentation (`src/`):** React 19, TypeScript (strict), CSS variables matching `prototype-ref/`.
- **Application / IPC (`src-tauri/src/commands/`):** Thin Tauri command handlers that parse inputs and call core services.
- **Event Store (`src-tauri/src/events/`):** Append-only SQLite `events` table (WAL mode) + event serialization/deserialization.
- **Projections (`src-tauri/src/projections/`):** Idempotent reducers that build queryable SQLite tables (`entities`, `links`, `tasks`, `habits`, `flashcards`, `fts_index`) from the event log.
- **Sristi AI Memory (`src-tauri/src/sristi/`):** Local context builder over SQLite FTS5 (and optional local embeddings) that grounds responses in cited local entities.
- **LAN Sync (`src-tauri/src/sync/`, M4):** mDNS peer discovery + signed event-log delta exchange over local Wi-Fi.