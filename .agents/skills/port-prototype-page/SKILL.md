---
name: port-prototype-page
description: "Port a static HTML/CSS/JS page from prototype-ref/ into a live React 19 view wired to real Tauri commands."
---

# Skill: Port Prototype Page

Follow these steps when converting a page from `prototype-ref/` into the real app:

1. **Inspect Reference (Read-Only):** Read the target `.html`, `.css`, and `.js` files in `prototype-ref/`. Extract layout structure, dark-mode tokens, and interactive behaviors without modifying `prototype-ref/`.
2. **Map Data & Actions:** List every piece of displayed data (read-model query) and every user action (domain event command). Confirm all required Tauri commands exist; if not, run the `add-event-type` skill first.
3. **Build React View:** Create the modular React 19 view under `src/pages/` using existing CSS tokens from `src/styles/tokens.css`.
4. **Wire Real State:** Replace all mock JS arrays and `localStorage` calls with typed wrappers from `src/lib/ipc.ts`. Include clean loading, empty, and error states.
5. **Verify:** Run `pnpm typecheck` and `pnpm test`, and confirm the page renders cleanly in the Tauri desktop window.