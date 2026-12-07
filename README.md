# CodeMie TaskFlow

A lightweight, client-side TaskFlow (to-do) application built with **HTML/CSS/Vanilla JavaScript** and persisted using **browser localStorage**.

This repository documents and implements the following **approved enhancements** only:

- **ENH-1 (CTF-3): Task Summary + Clear Completed**
  - Displays **Total / Active / Completed** counts (computed from the full dataset)
  - Provides **Clear completed** (browser confirmation; removes all completed tasks)

- **ENH-2 (CTF-2): Search Tasks**
  - Case-insensitive search
  - Works together with the status filters (All / Active / Completed)
  - Shows **"No matching tasks"** when search is non-empty and yields no results

## Out of scope
- **CTF-11** is explicitly excluded (no auto-exit edit mode on search changes).

## Tech stack
- HTML (`index.html`)
- CSS (`style.css`)
- Vanilla JS (`script.js`)
- Persistence: `localStorage` key **`taskflow.tasks`** with schema:
  ```json
  {"id":"string","text":"string","completed":false}
  ```

## Repository structure
- `/index.html`, `/style.css`, `/script.js` — application
- `/docs/design/HLD.md` — High-Level Design
- `/docs/design/LLD.md` — Low-Level Design
- `/docs/requirements/FRD.md` — Functional Requirements (ENH-1, ENH-2)
- `/docs/architecture/ARCHITECTURE.md` — Architecture overview
- `/docs/diagrams/architecture.mmd` — Mermaid architecture diagram
- `/docs/wireframes/WIREFRAMES.md` — Text wireframes
- `/docs/testing/TEST_REPORT.md` — Consolidated test report (latest verified results)
- `/docs/testing/gherkin/` — Gherkin scenarios
- `/docs/deployment/DEPLOYMENT.md` — Deployment documentation (plan + unverified execution report)
- `/docs/planning/IMPLEMENTATION_PLAN.md` — Implementation plan
- `/docs/reviews/CODE_REVIEW_SUMMARY.md` — Code review summary

## Run locally
### Option A: open directly
1. Open `index.html` in your browser.
2. Tasks are saved to your browser’s localStorage (per origin).

### Option B: run a local static server (recommended)
From the repo root:

- Python:
  ```bash
  python -m http.server 8080
  ```
  Then open: `http://localhost:8080/`

## Tests
This project includes a small **Node + JSDOM** test harness for automated UI/DOM verification.

Prerequisites:
- Node.js 18+ recommended

Run:
```bash
npm install
npm run test:harness
```

Notes:
- Node tooling is **for tests only**; the app itself is static and does not require Node to run.

## Deployment
This app is deployable on any static hosting provider (GitHub Pages, Netlify, S3, etc.).

See: `docs/deployment/DEPLOYMENT.md`

## Documentation set
See `docs/` for the complete documentation set including FRD, architecture, wireframes, test cases, and deployment documentation.

## Known limitations
- Jira API access was unavailable during documentation verification in this environment. Traceability is based on local design docs and verified implementation.
