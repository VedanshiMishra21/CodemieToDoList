# Deployment Documentation — CodeMie TaskFlow

## 1. Overview
CodeMie TaskFlow is a **static frontend application**. Deployment consists of serving the following files:
- `index.html`
- `style.css`
- `script.js`

No backend services or environment variables are required.

## 2. Deployable artifacts
### Option A: Deploy from repository root
Deploy these files from repo root:
- `index.html`
- `style.css`
- `script.js`

### Option B: Deploy from the `dist/` folder
A deployment-ready copy may exist in `dist/` (if generated locally). Deploy the contents of `dist/`.

## 3. Exclusions (do not deploy)
- `node_modules/`
- `tests/`
- `package.json`, `package-lock.json` (not required at runtime)
- `.claude/`, `.codemie/` (workflow tooling)

## 4. Deployment prerequisites
- Static hosting provider (GitHub Pages / Netlify / Vercel static / S3 / nginx)
- Modern browser support recommended

## 5. Suggested deployment steps (plan)
### 5.1 GitHub Pages (example)
1. Ensure repo contains `index.html`, `style.css`, `script.js` on the target branch.
2. In GitHub repo settings → Pages:
   - Source: `main` (root)
3. Save and wait for GitHub Pages build.
4. Validate using the Pages URL:
   - Add a task
   - Reload
   - Verify search, counts, clear completed

> This document does **not** claim that GitHub Pages is configured or that deployment was executed.

## 6. Local run (pre-deployment verification)
From repo root:
```bash
python -m http.server 8080
```
Open: `http://localhost:8080/`

## 7. Rollback plan
Because this is static:
- Rollback = redeploy a previously known-good `index.html`, `style.css`, `script.js`.
- If using git-based deployment, rollback = redeploy previous commit.

## 8. Execution report (UNVERIFIED)
- No production or public deployment has been performed or verified in this workflow.
