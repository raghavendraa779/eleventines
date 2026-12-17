---
name: add-event-type
description: "Add a new immutable domain event end-to-end across Rust, SQLite projections, Tauri IPC, and TypeScript."
---

# Skill: Add Event Type

Follow these steps in order whenever introducing a new state mutation:

1. **Define Event in Rust:** Add the new variant and strongly typed payload struct to the `DomainEvent` enum in `src-tauri/src/events/`.
2. **Update Projection:** Implement the idempotent SQLite projection handler in `src-tauri/src/projections/` so both live appends and full event-log replays produce identical state.
3. **Expose Tauri Command:** Add or update the typed `#[tauri::command]` in `src-tauri/src/commands/` and register it in `src-tauri/src/lib.rs`.
4. **Mirror in TypeScript:** Add matching TypeScript interfaces in `src/types/` and the typed `invoke()` wrapper in `src/lib/ipc.ts`.
5. **Write Tests:** Add a Rust unit test covering: (a) appending the event, (b) verifying the projected row, and (c) wiping projections and replaying the event log.
6. **Verify:** Run `cargo test --manifest-path src-tauri/Cargo.toml` and `pnpm typecheck`. Fix all errors before finishing.