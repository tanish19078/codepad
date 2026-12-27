# Architecture & Design Rules — TestSQL

## System Overview
- **Zero-dependency Node.js + Vanilla Web:** No bundler, no npm runtime dependencies. Local dev runs `server/index.js`; production runs static `public/` + serverless `api/*.js` on Vercel sharing `server/routes/api.js`, `server/middleware/guard.js`, and `server/services/mysql-runner.js`.
- **Split Catalog + On-Demand Question API:**
  - `GET /api/session` mints a short-lived HMAC-signed `HttpOnly; SameSite=Strict` cookie + CSRF header token.
  - `GET /api/bank` returns only lightweight topic + question metadata (~18 KB raw / ~4.5 KB gzip) for fast initial paint without leaking full prose/solutions/answers.
  - `GET /api/question?id=<id>` fetches one question at a time (without `answer`, `explanation`, or `solution`).
  - `POST /api/mcq/check` grades MCQs server-side; `POST /api/question/reveal` reveals model solutions/expected cases on explicit click.
  - `POST /api/sql/run` & `POST /api/sql/submit` run MySQL 8.0 via `mysql-runner.js` with SHA-256 LRU caching (256 entries) and adaptive Paiza polling.

## UI & Mobile Ergonomics
- **Desktop (`> 820px`):** 3-column Testpad workbench (collapsible numbered sidebar + question pane + draggable gutter + SQL/MCQ pane).
- **Mobile & Tablet (`<= 820px`):**
  - Use `100dvh` and `env(safe-area-inset-bottom)` so mobile address bars and soft keyboards never clip bottom actions.
  - Single-row compact header with secondary topic picker; zero horizontal overflow down to `320px`.
  - **Mobile Workbench Tabs (`Problem` | `Editor`/`Answer` | `Console`)** give 100% viewport height to each task, auto-switching to `Console` upon Run/Submit.
  - Dashboard switches from 6-column tables to clean stacked cards at `<= 640px`.
  - Touch inputs and SQL editor use `>= 16px` font-size on coarse/narrow viewports to prevent iOS Safari focus auto-zoom, with `>= 40px` touch targets.

## Key Tradeoffs
- **Paiza.IO MySQL 8.0 vs local MySQL:** Defaulting to Paiza avoids requiring local DB setup while executing real MySQL 8.0; optional `MYSQL_LOCAL_CMD` env lets local/CI setups bypass network latency.
- **In-memory caches on serverless:** Server LRU & rate-limit maps persist across warm Vercel invocations and degrade gracefully on cold starts; client-side run cache eliminates redundant `run` → `submit` trips.
