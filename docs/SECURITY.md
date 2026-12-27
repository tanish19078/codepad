# Security & Anti-Scraping Threat Model — TestSQL

## Low-Risk vs. Human-Gated Changes
- **Low-risk (autonomous with tests):** UI/CSS polish, mobile responsiveness, test speedups, caching, docs, question bank fixes verified by `npm test`.
- **Human-gated (require explicit approval):** Changing GitHub repo visibility (`public` ↔ `private`), adding authentication/billing, rotating production secrets, deleting archived question banks (`docs/archive/`, `dbms rev/`), or loosening API guardrails/rate limits.

## Threat Model & Controls

### 1. Static File & Path Traversal (`server/index.js`)
- Resolve requested paths with `path.relative(PUBLIC_DIR, filePath)` and reject any `..` escape or absolute path (`403`).
- Wrap `decodeURIComponent` in `try/catch` (`400` on malformed percent-encoding).
- Never store `questions.json` or source banks under `public/`.

### 2. XSS & Client Injection (`public/js/app.js`, `sql-editor.js`)
- Escape all text before HTML interpolation (`esc()`).
- Restrict Markdown `<img>` `src` strictly to local `images/...` paths or `https://` URLs (reject `javascript:`, `data:`, and attribute breakouts).
- Validate imported JSON backup schemas cleanly in `storage.js`.

### 3. API Abuse, DoS & Hanging Upstream Calls
- Cap request body size (`<= 64 KB` for SQL/API JSON) on both local Node and Vercel serverless routes.
- Enforce per-request `AbortSignal.timeout(12000)` on Paiza.IO `fetch()` calls and cap cached stdout size in `execCache`.
- Set security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Robots-Tag: noindex, nofollow, noarchive`).

### 4. Question Bank Anti-Scraping Boundaries (Honest Scope)
- **What IS blocked on the web app:**
  - Bulk static dumps (`/data/questions.json` and `/api/questions` do not exist).
  - Bulk solution/answer harvesting (catalog returns metadata only; MCQs grade server-side; model solutions require explicit rate-limited reveal).
  - Naive automated scripts (`curl`, `wget`, `python-requests`, `scrapy`, cross-origin fetches) via HMAC-signed `HttpOnly; SameSite=Strict` session tokens, same-origin `Origin`/`Sec-Fetch-Site` checks, scraper UA filtering, per-IP sliding-window rate limits, and `robots.txt`.
- **Fundamental limits (be transparent):**
  - Anything rendered in a human's browser can eventually be read slowly by a human or full-browser automation.
  - **Repository visibility:** If the GitHub repository itself is `PUBLIC`, source files (`server/data/questions.json`, `tools/sources/`, `dbms rev/`) are directly readable on GitHub. Make the GitHub repo **Private** to protect source data end-to-end (Vercel Hobby deploys private repos).
  - Set `TESTSQL_GUARD_SECRET` in Vercel Environment Variables for cross-instance HMAC signing consistency.
