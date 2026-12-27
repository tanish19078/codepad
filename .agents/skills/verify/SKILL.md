---
name: verify
description: Repo-specific end-to-end verification checklist for TestSQL before claiming any change complete.
---

# TestSQL Verification Checklist

Run every step from the repo root (`codepad/`) before committing or claiming work done:

1. **Syntax Check (all JS files):**
   ```powershell
   Get-ChildItem -Recurse -Include *.js | Where-Object { $_.FullName -notmatch 'node_modules' } | ForEach-Object { node -c $_.FullName; if ($LASTEXITCODE -ne 0) { exit 1 } }
   ```
2. **Offline Schema, Unit, Security & HTTP Suite (`~0.2s`):**
   ```powershell
   npm run test:offline
   ```
3. **Historical Failure Regression Eval:**
   ```powershell
   npm run eval
   ```
4. **Full Live MySQL 8.0 + Parallel Cache Suite (`~5-7s`):**
   ```powershell
   npm test
   ```
5. **Bad-Condition Checks (covered automatically in `verify-dbms-bank.js`):**
   - Path traversal (`GET /../package.json` → `403`/`404`) and malformed URI (`GET /%E0%A4%A` → `400`).
   - Bulk dump blocked (`GET /data/questions.json` → `404`), scraper UA blocked (`403`), rate limit triggers (`429`).
   - Oversized SQL payload (`413`), invalid JSON (`400`), empty SQL (`400`), syntax error line remapping (`(editor)`).
6. **Before/After Measurement:** On performance or bundle changes, report measured numbers (bytes, ms, test wall time) — no unmeasured claims.
