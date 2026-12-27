# TestSQL — DBMS & MySQL 8.0 Practice Platform

**TestSQL** is a Testpad-inspired, zero-login MySQL 8.0 and DBMS practice platform containing **192 topic-wise questions** (**98 live MySQL coding problems** + **94 verified theory MCQs**) organized across **12 DBMS syllabus topics**.

> Legacy Java/OOPS & CSES question banks from earlier commits of this repository are preserved untouched inside [`docs/archive/`](docs/archive/README.md) alongside the full Git commit history.

---

## Features

- **Responsive Mobile & Desktop Testpad UI**: Desktop 3-column workbench with draggable gutter, plus a dedicated **mobile tabbed workbench (`Problem` | `SQL Editor` / `Answer` | `Output`)**, card-based mobile topic lists, `100dvh` safe-area layout, and 16px touch inputs (zero iOS zoom).
- **Anti-Scraping & Security Hardening**: Full question bank is stored server-side only (`server/data/questions.json`, never publicly served), `/api/bank` sends only a lightweight ~18 KB catalog (no prose/answers/solutions), MCQs grade server-side (`/api/mcq/check`), model solutions load on explicit rate-limited reveal (`/api/question/reveal`), and all API endpoints require HMAC-signed `HttpOnly; SameSite=Strict` session tokens + same-origin checks + per-IP rate limits + `robots.txt`.
- **Real MySQL 8.0 Execution & Grading**: Runs your `SELECT`, `DDL/DML`, `VIEW`, `PROCEDURE`, `FUNCTION`, `TRIGGER`, `CURSOR`, exception handlers (`SIGNAL`/`GET DIAGNOSTICS`), and `TRANSACTION` scripts against live MySQL 8.0 (`api.paiza.io` or an optional local `mysql` binary) with tabular expected-vs-actual diffing and editor line-number error remapping.
- **Testpad-Style SQL Editor**: Read-only syntax-highlighted `CREATE TABLE / INSERT` setup header (`editor-head`), editable line-numbered SQL area (`editor-main`) with live highlighting, word-grouped Undo/Redo, Tab indentation, and dynamic schema-aware autocomplete (keywords + parsed tables & columns).
- **Zero Login — Pure Browser Storage**: Every SQL draft, MCQ selection, solved status, topic collapse state, theme preference, and session timer is automatically persisted in browser `localStorage` (`testsql-v1`), with one-click JSON Export/Import and Reset.
- **Instant MCQ Grading**: Custom Testpad radio interface with `Clear selection`, immediate verification, and detailed **Why & How** explanations.
- **Custom Query Scratchpad**: Toggle `custom query` in the Console drawer to run arbitrary exploratory `SELECT` / `SHOW TABLES` / `DESCRIBE` queries against any question's pre-loaded tables.

---

## Topic-Wise Question Bank (192 Questions)

| # | Topic | Coding | MCQs | Total |
|---:|---|---:|---:|---:|
| 01 | DDL, Constraints & DML | 6 | 2 | 8 |
| 02 | DQL, Filtering, Aggregates & Grouping | 6 | 2 | 8 |
| 03 | Joins | 8 | 1 | 9 |
| 04 | Subqueries & Set Operations | 15 | 1 | 16 |
| 05 | Views & Access Control (DCL) | 6 | 17 | 23 |
| 06 | Functional Dependencies, Normalization & Decomposition | 15 | 48 | 63 |
| 07 | Stored Procedures, Scope & Control Flow | 18 | 9 | 27 |
| 08 | Cursors & Exception Handling | 7 | 2 | 9 |
| 09 | Stored Functions | 8 | 0 | 8 |
| 10 | Triggers | 8 | 0 | 8 |
| 11 | Transactions & ACID | 1 | 0 | 1 |
| 12 | File Structures, Indexing, Hashing & B-Trees | 0 | 12 | 12 |
| | **Total** | **98** | **94** | **192** |

Sources merged and deduplicated: **ETE Set 1** (45 Coding + 10 MCQs), **DBSTA Lab** (15 Coding), and **ST2 Practice & Theory** (38 Coding with 24 diagram images + 84 MCQs).

---

## Quick Start (Local)

Requires **Node.js 18+** (zero external npm dependencies needed).

```bash
npm start
# Open http://localhost:3000
```

### Optional: Use a Local MySQL Server
By default, `/api/sql/run` and `/api/sql/submit` execute against live **MySQL 8.0** via Paiza.IO. To run against a local MySQL CLI instead, set:

```bash
MYSQL_LOCAL_CMD=mysql
MYSQL_HOST=127.0.0.1
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=testsql_sandbox
```

---

## Scripts & Verification

```bash
# Rebuild server/data/questions.json from tools/sources/ (verifies ETE solutions on MySQL 8.0)
npm run build:bank

# Fast offline schema, unit, security, anti-scraping, and HTTP API tests (~0.2s)
npm run test:offline

# Historical failure regression eval harness
npm run eval

# Full suite including parallel live MySQL 8.0 integration & LRU cache checks (~5-7s)
npm test
```

---

## Project Structure

```text
├── api/                         # Vercel serverless functions (/api/health, /api/sql/run, /api/sql/submit)
├── docs/archive/                # Archived Java/OOPS & CSES question JSONs for future reuse
├── public/
│   ├── index.html               # Testpad-style Dashboard + 3-Column Workbench shell
│   ├── css/style.css            # Testpad coral-light + optional dark theme
│   ├── js/
│   │   ├── storage.js           # Zero-login browser localStorage persistence + export/import
│   │   ├── sql-editor.js        # Syntax-highlighted SQL editor with undo stack & schema autocomplete
│   │   └── app.js               # Topic dashboard, Markdown/diagram renderer, MCQ grader, SQL runner UI
│   ├── data/questions.json      # Generated & verified 192-question DBMS bank
│   └── images/st2/              # 24 DBMS schema/diagram PNGs for ST2 questions
├── server/
│   ├── index.js                 # Local Node.js HTTP server (static files + /api/*)
│   ├── routes/api.js            # REST API router
│   └── services/mysql-runner.js # MySQL 8.0 script builder, DELIMITER normalizer, grader & DCL verifier
└── tools/
    ├── sources/                 # ETE Set 1 & ST2/DBSTA source datasets + verified solutions
    ├── build-dbms-bank.js       # Topic-wise merger & MySQL 8.0 expected-output generator
    └── verify-dbms-bank.js      # Automated bank integrity & MySQL 8.0 test suite
```

## Deploying to Vercel

`vercel.json` is pre-configured to serve `public/` statically and deploy `api/*.js` as serverless functions automatically — simply connect this repository to Vercel and deploy.
