# AGENTS.md — TestSQL Engineering Guide

## Commands
- `npm start` — Run local HTTP + MySQL 8.0 API server at `http://localhost:3000`
- `npm run test:offline` — Fast schema, unit, security, and HTTP API tests (~0.2s, no external network)
- `npm test` — Full suite including parallel live MySQL 8.0 smoke tests + LRU cache check (~5-7s)
- `npm run eval` — Historical failure regression eval harness
- `npm run build:bank` — Rebuild `server/data/questions.json` from `tools/sources/` (uses `tools/.cache/`; pass `--refresh` for fresh MySQL 8.0 runs)
- Syntax check all JS (PowerShell 5.1): `Get-ChildItem -Recurse -Include *.js | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { node -c $_.FullName }`

## Non-Obvious Invariants
1. **Windows PowerShell 5.1 shell:** Never use `&&`/`||` or bash utilities. Use `;` with `$LASTEXITCODE` checks, and single-quoted here-strings `@' ... '@ | node -` for inline scripts.
2. **Server-only question bank:** The full question bank lives at `server/data/questions.json` — **never** expose it inside `public/` or return bulk `solution`/`answer`/`explanation` fields from `/api/bank` or `/api/question`.
3. **100% live MySQL 8.0 grading:** All 177 coding questions execute live on MySQL 8.0 (Paiza.IO or local `MYSQL_LOCAL_CMD`). DCL (`CREATE USER`/`GRANT`/`REVOKE`, e.g. `ete-pq21`, `set3-q11`) works inside Paiza's `--skip-grant-tables` sandbox because `pre` runs `FLUSH PRIVILEGES;` first — never revert to regex-only grading.
4. **Zero-login browser persistence:** Drafts, MCQ choices, solved state, and timer persist in `localStorage` (`testsql-v1`). Never require login or wipe saved keys without backward-compatible hydration.
5. **Vercel serverless parity:** Every route in `server/routes/api.js` must have a thin matching handler under `api/` and `vercel.json` must include `server/data/questions.json` via `functions.*.includeFiles`.
6. **Preserve Git history & archives:** Never delete legacy commits or `docs/archive/` (Java/OOPS banks) or `dbms rev/`.

## Reference Docs
- [docs/PRODUCT.md](docs/PRODUCT.md) — Product goals, taste, and non-goals
- [docs/DESIGN.md](docs/DESIGN.md) — Architecture, mobile/desktop UX rules, and tradeoffs
- [docs/SECURITY.md](docs/SECURITY.md) — Threat model, anti-scraping boundaries, and human-gated changes
- [.agents/skills/verify/SKILL.md](.agents/skills/verify/SKILL.md) — End-to-end verification checklist
