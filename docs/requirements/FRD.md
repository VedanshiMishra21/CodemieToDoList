# Functional Requirements Document (FRD) — CodeMie TaskFlow

## 1. Purpose
Define the functional requirements and acceptance criteria for the **approved scope only**:
- **ENH-1 (CTF-3): Task Summary + Clear Completed**
- **ENH-2 (CTF-2): Search Tasks**

This FRD is based on:
- Verified local implementation (`index.html`, `script.js`, `style.css`)
- Local design documents (`docs/design/HLD.md`, `docs/design/LLD.md`)

> Jira API access was unavailable in this environment; requirements are documented here to provide an auditable specification.

## 2. In Scope
### 2.1 ENH-1 (CTF-3): Task Summary + Clear Completed
#### FR-ENH1-01 — Summary counts displayed
**Description:** The UI must display the following summary counts:
- Total tasks
- Active tasks
- Completed tasks

**Acceptance Criteria:**
1. Counts are visible on the main screen.
2. Counts update after add/edit/delete/toggle/clear-completed operations.

#### FR-ENH1-02 — Counts computed from full dataset
**Description:** Summary counts must be computed from the entire stored dataset, not from the currently filtered/searched view.

**Acceptance Criteria:**
1. Changing filter (All/Active/Completed) does not change the displayed counts.
2. Changing search query does not change the displayed counts.

#### FR-ENH1-03 — Clear completed button availability
**Description:** Provide a Clear completed action.

**Acceptance Criteria:**
1. Clear completed control is always visible.
2. Clear completed is disabled when there are zero completed tasks.

#### FR-ENH1-04 — Clear completed confirmation
**Description:** Clearing completed tasks is destructive and must prompt for confirmation.

**Acceptance Criteria:**
1. Clicking Clear completed shows a browser confirmation dialog.
2. If the user cancels, no tasks are removed.

#### FR-ENH1-05 — Clear completed removes completed tasks globally
**Description:** Clear completed must remove all completed tasks regardless of current filter/search.

**Acceptance Criteria:**
1. Completed tasks are removed from the underlying dataset.
2. Removal occurs even if the current view is Active-only or filtered by a search query.
3. After clearing, counts and UI update accordingly.

---

### 2.2 ENH-2 (CTF-2): Search Tasks
#### FR-ENH2-01 — Search input available
**Description:** Provide a search input above the status filters.

**Acceptance Criteria:**
1. Search input is visible on the main screen.
2. Search input is positioned above the filter controls.
3. Search input has an accessible label.

#### FR-ENH2-02 — Case-insensitive matching
**Description:** Search must be case-insensitive.

**Acceptance Criteria:**
1. Searching for `read`, `READ`, or `ReAd` yields the same results.

#### FR-ENH2-03 — Search combines with filters
**Description:** Search must work with existing filters (All/Active/Completed).

**Acceptance Criteria:**
1. Visible tasks are those that match BOTH the selected filter AND the search query.

#### FR-ENH2-04 — Trimmed query
**Description:** Leading/trailing whitespace must not affect search behavior.

**Acceptance Criteria:**
1. Query consisting only of whitespace behaves like an empty query.

#### FR-ENH2-05 — No matching results message
**Description:** When the search query is non-empty and yields zero results, show an explicit message.

**Acceptance Criteria:**
1. If query is non-empty and visible list is empty, display: **"No matching tasks"**.
2. If query is empty and visible list is empty, display the existing filter-specific empty-state message.

## 3. Out of Scope
- **CTF-11**: any behavior where changing search automatically exits edit mode.
- Any changes to data schema or storage key.
- Sorting, bulk operations other than Clear completed, or additional UI features.

## 4. Data & Compatibility Requirements
### DR-01 — Storage key
- Must use localStorage key: **`taskflow.tasks`**

### DR-02 — Task schema
- Each task must follow:
  ```json
  {"id":"string","text":"string","completed":false}
  ```

### DR-03 — Backwards compatibility
- Existing stored tasks using the above schema must continue to load without migration.

## 5. Non-Functional Requirements
- NFR-01: Usability — UI updates immediately on filter/search changes.
- NFR-02: Performance — filtering/counting remains responsive for typical list sizes.
- NFR-03: Resilience — localStorage errors must not crash the UI.
