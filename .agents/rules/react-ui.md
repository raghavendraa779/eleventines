---
trigger: glob
globs: "src/**/*.{ts,tsx,css}"
---

# React 19 & Frontend UI Rules

1. **Strict TypeScript:** No `any`, no `@ts-ignore`. Keep shared IPC request/response types in `src/types/`.
2. **IPC Boundary:** Never import SQLite or filesystem plugins directly in UI components. Route all backend calls through typed wrapper functions in `src/lib/ipc.ts`.
3. **Design Fidelity:** Match the dark-mode color palette, typography, spacing, and layout rhythm from `prototype-ref/` using CSS variables in `src/styles/tokens.css`. Never edit files in `prototype-ref/`.
4. **Domain-Agnostic UI:** Keep labels, placeholders, and filters generic enough for any field (research, engineering, medicine, law, arts, personal study).
5. **State Flow:** Treat Rust/SQLite projections as the single source of truth. After dispatching a write command, refresh from the projection or apply a reversible optimistic update.