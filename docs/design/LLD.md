# Low-Level Design (LLD) — CodeMie TaskFlow (ENH-1, ENH-2)

## 1. Purpose
Define the concrete implementation approach for ENH-1 and ENH-2 in the existing vanilla JS TaskFlow app, while preserving existing behavior and localStorage compatibility.

## 2. Constraints (Must Follow)
- Do not change storage key: **`taskflow.tasks`**.
- Do not change task schema: `{ id: string, text: string, completed: boolean }`.
- Preserve existing add/edit/delete/toggle/filter behaviors.
- **Search must not automatically exit edit mode** (CTF-11 is out of scope).
- Do not add other features.

## 3. Files & Responsibilities
- `index.html`
  - Search input above filters.
  - Summary counts UI.
  - Clear completed button.
- `style.css`
  - Styles for new summary/search controls consistent with existing theme.
- `script.js`
  - `searchQuery` state.
  - DOM refs for new UI.
  - `render()` extended to compute counts and apply search+filter.
  - Event listeners for search input and clear completed.

## 4. UI Markup (implemented)
### 4.1 Search Input
Requirement: search input is placed above the filters and has an accessible label.

### 4.2 Summary + Clear Completed
Requirement: summary shows Total/Active/Completed counts and a Clear completed button that is always visible and disabled when there are no completed tasks.

## 5. Key Implementation Details (script.js)
### 5.1 State
- `searchQuery: string` (in-memory only, not persisted)

### 5.2 Counts computation (ENH-1)
- Counts are computed from the full `tasks` dataset.
- Derived values:
  - `total = tasks.length`
  - `completed = tasks.filter(t => t.completed).length`
  - `active = total - completed`

### 5.3 Search normalization (ENH-2)
- Trim query and convert to lowercase.
- Case-insensitive substring match against `task.text`.

### 5.4 Visibility selector (filter AND search)
- Filter selector:
  - All → include all tasks
  - Active → include tasks where `completed=false`
  - Completed → include tasks where `completed=true`
- Search selector:
  - Empty query → include all (within current filter)
  - Non-empty query → include tasks where text includes query (case-insensitive)

### 5.5 Empty state
- If visible list is empty:
  - search query non-empty → show **"No matching tasks"**
  - else → show existing filter-specific empty text

### 5.6 Clear completed behavior
- Button disabled if completed count is 0.
- Clicking clear:
  - shows `window.confirm(...)`
  - if confirmed: removes all completed tasks (`tasks = tasks.filter(!completed)`)
  - saves to localStorage, re-renders

## 6. Edge Cases
- Search + Completed filter: when search hides all rows → "No matching tasks".
- Clear completed while filter/search active: removes all completed globally.
- Edit mode + search changes: no special behavior added (CTF-11 out of scope).

## 7. Traceability
### 7.1 Jira mapping
- Epic: **CTF-1**
- Story mapping used by this repository documentation:
  - **CTF-3 → ENH-1**
  - **CTF-2 → ENH-2**

> Jira API access was unavailable in this environment; mapping is based on the verified workflow scope.

## 8. Verification Checklist
See:
- `docs/testing/TEST_REPORT.md`
- `docs/testing/gherkin/`
