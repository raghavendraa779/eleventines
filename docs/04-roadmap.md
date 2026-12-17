# 04 — Phased Roadmap

Build strictly one milestone at a time. Do not implement future milestones early.

## M0: Spine (Active)
- **Scope:** Scaffold Tauri v2 + React 19 + TypeScript + Rust + SQLite (WAL mode). Create `events` table, HLC/timestamp helper, `SystemPinged` test event, basic projection, and `src/styles/tokens.css` extracted from `prototype-ref/`.
- **Done Criteria:** `cargo test` and `pnpm typecheck` pass; desktop app launches and displays live event count from SQLite.
- **Out of Scope:** UI modules, AI, sync.

## M1: Knowledge Core
- **Scope:** `entities` + `links` projections; CRUD for Notes, Research Sources, Tasks, and bidirectional Graph Links. Port `notes` and `tasks` pages from `prototype-ref/`.
- **Done Criteria:** Create/edit/link items -> persisted as events -> survives restart -> `rebuild_projections()` reproduces identical state.

## M2: Learning & Rhythm
- **Scope:** Flashcards (spaced repetition scheduling), Habits (daily logs & streaks), Calendar view, Analytics, and Timeline Replay (read state at any past timestamp). Port `study`, `habits`, `calendar`, `analytics` pages.
- **Done Criteria:** Reviews schedule accurately; timeline scrub replays historical state without mutating the event log.

## M3: Sristi AI Local Memory
- **Scope:** SQLite FTS5 index over all entities + local context assembler + Sristi chat UI (`sristi` page) with offline fallback and explicit local entity citations.
- **Done Criteria:** Asking Sristi about a stored note, source, or task returns a grounded response citing exact local IDs.

## M4: Local Wi-Fi Multi-Device Sync
- **Scope:** mDNS LAN discovery + signed event-log delta sync protocol (Desktop ↔ Android).
- **Done Criteria:** Two devices on the same Wi-Fi exchange missed events with zero data loss or duplicate projections.