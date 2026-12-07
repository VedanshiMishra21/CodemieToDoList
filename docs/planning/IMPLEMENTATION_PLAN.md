# Implementation Plan — CodeMie TaskFlow (ENH-1, ENH-2)

## Scope
- ENH-1 (CTF-3): Summary counts + Clear completed
- ENH-2 (CTF-2): Search tasks (case-insensitive + works with filters)

## Constraints
- Preserve localStorage key `taskflow.tasks`
- Preserve schema `{id,text,completed}`
- Do not implement CTF-11 (auto-exit edit mode on search change)

## Plan (as implemented)
1. Update UI (`index.html`)
   - Add search input above filters
   - Add summary counts block
   - Add Clear completed button

2. Update styles (`style.css`)
   - Add layout styles for search and summary blocks

3. Update logic (`script.js`)
   - Add `searchQuery` state
   - Extend `render()` to:
     - compute counts from full dataset
     - compute visible list via filter AND search
     - set empty state based on search vs filter
     - enable/disable clear completed
   - Add handlers:
     - search input `input` event → update `searchQuery`, render
     - clear completed click → confirm → remove completed → save → render

4. Verification
   - Manual and/or harness-based checks for:
     - counts correctness across operations
     - clear completed enable/disable + confirm
     - search behavior and empty states
     - persistence

## Deliverables
- Updated app files
- FRD, HLD, LLD
- Test cases (Gherkin)
- Test report
- Deployment documentation
