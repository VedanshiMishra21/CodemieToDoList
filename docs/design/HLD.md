# High-Level Design (HLD) — CodeMie TaskFlow (ENH-1, ENH-2)

## 1. Purpose & Scope
This document describes the high-level design for the following **approved enhancements only**:

- **ENH-1 (CTF-3): Task Summary and Clear Completed**
  - Display **Total**, **Active**, **Completed** counts.
  - Counts are computed from the **entire task dataset**, regardless of current filter or search.
  - Provide a **Clear completed** action that removes all completed tasks in one operation, regardless of filter/search.
  - **Clear completed** remains visible but is **disabled** when there are no completed tasks.
  - Show a **browser confirmation** before clearing completed tasks.

- **ENH-2 (CTF-2): Search Tasks**
  - Add a search input **above** the status filters.
  - Case-insensitive search.
  - Search combines with the existing filters (**All / Active / Completed**).
  - When search is non-empty and yields zero results, show **"No matching tasks"**.
  - Preserve existing empty-state messages when search is empty.

### Out of Scope
- Any behavior where changing search automatically exits edit mode (**CTF-11**) is explicitly **out of scope**.
- Any changes to task schema, storage key, or localStorage compatibility.
- Any new features beyond the above.

## 2. Current System Overview
### 2.1 Architecture
TaskFlow is a small single-page app using:
- **HTML** for structure (`index.html`)
- **CSS** for styling (`style.css`)
- **Vanilla JavaScript** for state, rendering, and events (`script.js`)
- **localStorage** for persistence (`taskflow.tasks`)

There is no backend and no required build pipeline.

### 2.2 State & Render Model
- In-memory state variables:
  - `tasks: Array<{id: string, text: string, completed: boolean}>`
  - `currentFilter: 'all' | 'active' | 'completed'`
  - `editingId: string | null`
  - `searchQuery: string` (not persisted)
- Rendering is performed by `render(focusSpec)` and derives:
  - dataset counts (Total/Active/Completed)
  - visible list (filter AND search)

## 3. Target User Experience
### 3.1 Layout Changes
- Add **Search input** above filter controls.
- Add **Task Summary** block (Total/Active/Completed counts).
- Add **Clear completed** button near the summary, always visible.

### 3.2 Behavior
- Visible list becomes the intersection of:
  - filter selection (All/Active/Completed)
  - search results (case-insensitive substring)
- Summary counts and clear-completed enabled state are computed from full `tasks`.

## 4. High-Level Component Design
Because this is a single-script application, the design is organized into functional components:

1) **Storage Layer**
- `loadTasks()` / `saveTasks()` using localStorage key `taskflow.tasks`.

2) **State**
- `tasks`, `currentFilter`, `editingId`, `searchQuery`.

3) **Selectors**
- Filter selector: All/Active/Completed
- Search selector: case-insensitive `substring` match
- Summary selector: counts from full dataset

4) **UI Renderer**
- `render()` updates:
  - Summary count UI
  - Clear-completed disabled state
  - Task list DOM
  - Empty-state message

5) **Event Handlers**
- Search input `input` event → set `searchQuery`, call `render()`.
- Clear completed click → confirm → remove completed → save → render.

## 5. Data Flow
### 5.1 Normal Render
1. User action updates state.
2. `render()` derives:
   - `counts = { total, active, completed }` from `tasks`
   - `visibleTasks = tasks filtered by currentFilter AND searchQuery`
3. UI updates accordingly.

### 5.2 Clear Completed
1. User clicks **Clear completed**.
2. Browser confirm shown.
3. If user confirms:
   - `tasks = tasks.filter(t => !t.completed)`
   - `saveTasks()`
   - `render()` (maintaining filter + search)

## 6. Key Design Decisions
- Derived state only (counts and visible list are derived at render time).
- Compatibility preserved (schema + storage key unchanged).
- Search does not auto-exit edit mode (CTF-11 out of scope).
- Confirmation uses `window.confirm()`.

## 7. Non-Functional Considerations
- Performance: O(n) filtering/counting per render; acceptable for typical list sizes.
- Accessibility: search input has label; disabled state uses `disabled` attribute.
- Resilience: try/catch around localStorage operations.

## 8. Traceability
### 8.1 Jira mapping
- Epic: **CTF-1**
- Story mapping used by this repository documentation:
  - **CTF-3 → ENH-1** (Summary + Clear completed)
  - **CTF-2 → ENH-2** (Search)

> Jira API access was unavailable in this environment; this mapping is taken from the verified workflow scope provided for this project.

### 8.2 Design + test references
- FRD: `docs/requirements/FRD.md`
- Test report: `docs/testing/TEST_REPORT.md`
- Gherkin: `docs/testing/gherkin/`

## 9. Risks & Dependencies
- Static hosting: must serve `index.html`, `style.css`, `script.js` from same directory.
- Browser storage: localStorage data is per-origin.
- Jira/Confluence access: may be restricted in some environments.
