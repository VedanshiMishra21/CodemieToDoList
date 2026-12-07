# Architecture — CodeMie TaskFlow

## 1. Overview
CodeMie TaskFlow is a **static single-page application** (SPA) implemented with:
- `index.html` (markup)
- `style.css` (styling)
- `script.js` (state, rendering, events)

Persistence is handled via **browser localStorage** using key: `taskflow.tasks`.

There is **no backend** and no required build step for runtime.

## 2. Runtime Components
- **UI Layer (DOM)**
  - Task input + list
  - Status filters (All / Active / Completed)
  - Search input (ENH-2)
  - Summary counts + Clear completed (ENH-1)

- **State Layer (in-memory)**
  - `tasks` array
  - `currentFilter`
  - `searchQuery`
  - `editingId`

- **Storage Layer**
  - `loadTasks()` reads from localStorage
  - `saveTasks()` writes to localStorage (try/catch)

## 3. Data Flow
1. User actions (add/edit/delete/toggle/filter/search/clear) trigger event handlers.
2. Event handlers update in-memory state.
3. `render()` derives:
   - summary counts (dataset-level)
   - visible tasks (filter AND search)
4. UI updates.
5. Persistence occurs via `saveTasks()` when state changes.

## 4. Diagram
See Mermaid diagram:
- `docs/diagrams/architecture.mmd`

> If your Confluence instance supports Mermaid macros, the same diagram can be pasted there.

## 5. Deployment Topology
- Static hosting (GitHub Pages, Netlify, S3, etc.) serving `index.html`, `style.css`, `script.js`.
- No server runtime dependencies.

## 6. Security Considerations
- Task text is rendered with `textContent` (not `innerHTML`) to avoid script injection.
- Data is stored locally per-origin (not transmitted).
