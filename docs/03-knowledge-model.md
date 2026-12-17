### 3. `docs/03-knowledge-model.md`
```markdown
# 03 — Domain-Agnostic Knowledge Model

Eleventines must work for **any person in any field** (engineering, medicine, law, arts, research, personal growth). Never hardcode domain-specific schemas.

## 1. Unified Entities (`entities` projection)
Every piece of personal intelligence is an Entity with a `kind`:
- `note` — Evergreen notes, concepts, summaries, lecture notes
- `source` — Research papers, books, articles, videos, links, citations
- `task` — Actionable items with status, priority, and optional due date
- `flashcard` — Spaced-repetition Q&A / cloze cards linked to notes or sources
- `habit` — Recurring routines tracked over time
- `journal` — Daily reflections and logs

Common fields across all entities:
- `id` (UUID), `kind`, `title`, `body_markdown`, `metadata_json` (kind-specific fields), `status` (`active` | `archived`), `created_at`, `updated_at`.

## 2. Organizers (No Silos)
Entities connect across life areas without rigid folders:
- **Domains / Interests:** High-level fields (e.g., *Distributed Systems*, *Biochemistry*, *Finance*).
- **Projects:** Time-bound efforts with a clear outcome.
- **Goals:** Measurable targets linked to tasks, habits, and study progress.

## 3. Typed Knowledge Graph (`links` projection)
Any two entities can be connected with a directional, typed edge:
- `from_id` -> `to_id`
- `relation`: `relates_to` | `part_of` | `cites` | `supports` | `contradicts` | `derived_from` | `blocks`

## 4. Sristi AI Memory View
Sristi reads from a unified SQLite FTS5 index (`fts_entities`) plus graph neighbors (`links`) and recent timeline events, always citing exact entity IDs (e.g., `note:<id>`, `source:<id>`).