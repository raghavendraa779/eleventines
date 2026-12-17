---
trigger: model_decision
description: "Load when working on Sristi AI, local memory indexing, context retrieval, or chat features."
---

# Sristi AI & Local Memory Rules

1. **Local-First Memory:** Index user events, notes, research sources, tasks, and study progress locally using SQLite FTS5 (and optional local embeddings). Never require a cloud vector DB.
2. **Grounded Responses:** Every answer that references user knowledge must assemble context from local projections and cite the exact local entity IDs (e.g., `note:123`, `task:45`).
3. **Privacy Boundary:** Never send raw user data to external APIs without an explicit user-configured provider and opt-in setting. Support a fully offline fallback mode.
4. **Read-Only by Default:** Sristi AI may suggest creating tasks, notes, or flashcards, but any state mutation must still emit a confirmed, standard domain event through the Rust Event Store.