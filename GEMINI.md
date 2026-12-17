# Eleventines — Personal Intelligence Operating System (PIOS)

## Mission
Build a local-first, domain-agnostic Personal Intelligence & Research OS that unifies tasks, notes, research sources, study/flashcards, habits, calendar, journal, analytics, and a memory-backed AI companion (**Sristi AI**) on the user's own devices with no mandatory cloud.

## Tech Stack
- **Desktop Shell & Backend:** Tauri v2 + Rust
- **Local Storage:** SQLite (WAL mode) as an append-only Event Store + materialized read-model projections
- **Frontend:** React 19 + TypeScript + CSS (matching the dark-mode design tokens in `prototype-ref/`)
- **Sync (M4):** Direct local Wi-Fi (LAN/mDNS) event-log delta sync (Desktop ↔ Android)

## Hard Architectural Invariants
1. **Event Sourcing First:** Every state mutation MUST be appended to the Rust SQLite Event Store first. Read models/projections derive strictly from events.
2. **Strict IPC Boundary:** React never touches SQLite directly. All reads and writes go through typed Tauri commands.
3. **Domain-Agnostic Data Model:** Never hardcode a single profession, subject, or field. Entities, organizers, and knowledge-graph links must work for any user in any discipline.
4. **Read-Only Prototype:** Never modify or delete files inside `prototype-ref/`. Use it only as a visual and UX reference.
5. **Offline-First:** Never introduce mandatory cloud APIs, external hosted databases, or telemetry.
6. **Milestone Discipline:** Only implement features in the active milestone of `docs/04-roadmap.md`. Do not build ahead.

## Workspace Map
- `prototype-ref/` — Static 9-page dark-mode HTML/CSS/JS reference (READ-ONLY)
- `docs/` — Distilled architecture, event schema, knowledge model, and roadmap
- `src/` — React 19 + TypeScript UI
- `src-tauri/` — Rust core, SQLite Event Store, projections, and Tauri commands

## Verification Commands
Run these after every code change and fix all errors before finishing:
- Rust: `cargo test --manifest-path src-tauri/Cargo.toml`
- Frontend types: `pnpm typecheck`
- Frontend tests: `pnpm test`