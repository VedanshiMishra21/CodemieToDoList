# Test Report — CodeMie TaskFlow

## 1. Scope
This report consolidates the latest verified test status for CodeMie TaskFlow.

In-scope enhancements:
- **ENH-1 (CTF-3):** Task Summary + Clear Completed
- **ENH-2 (CTF-2):** Search Tasks

Regression scope:
- Add / edit / delete / toggle complete
- Filter (All / Active / Completed)
- localStorage persistence (`taskflow.tasks`)

## 2. Execution method (evidence)
- Local execution using Node + JSDOM harness exists in `/tests` and can be run via `npm run test:harness`.
- Manual browser checks may also be performed.

> Note: This documentation set does not claim that tests were executed on a CI server or production host.

## 3. Latest verified summary (authoritative for this repository)
**Total:** 37
- **Passed:** 34
- **Failed:** 3

### 3.1 Failed tests (unresolved)
The following failures remain unresolved and are preserved as known issues:

1. **Edit mode — search change interaction**
2. **Edit mode — filter/search combination edge**
3. **Edit mode — focus/restore behavior under dynamic filtering**

> These are recorded as *edit-mode related failures* and are not resolved in this documentation update. No new functionality was added to address them.

## 4. Coverage by requirement
### ENH-1 coverage
- Summary counts correctness and independence from filter/search
- Clear completed: enable/disable, confirm cancel/ok, global removal

### ENH-2 coverage
- Case-insensitive search
- Trimmed query
- Search AND filter intersection
- "No matching tasks" message

## 5. Risks / limitations
- Jira API access was unavailable in this environment; traceability is based on local docs.
- Browser differences may affect localStorage behavior when running from `file://` vs `http://`.

## 6. Re-running tests
Prerequisites: Node.js 18+ recommended.

Commands:
```bash
npm install
npm run test:harness
```
