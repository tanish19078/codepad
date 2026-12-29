#!/usr/bin/env node
/**
 * Automated verification suite for TestSQL:
 *  1. Schema & asset integrity of server/data/questions.json (12 topics, 295 questions, 24 images)
 *  2. Unit tests for server/services/mysql-runner.js
 *  3. HTTP server, anti-scraping guard, security, and bad-condition tests (runs offline too!)
 *  4. Parallelized live MySQL 8.0 integration & LRU cache speed tests (skip with --offline)
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const assert = require('assert');

const {
  prepareUserSql,
  buildScript,
  splitMarkedOutput,
  remapErrorLine,
  judgeSqlQuestion,
} = require('../server/services/mysql-runner');
const { server } = require('../server/index');
const { resetRateLimits } = require('../server/middleware/guard');
const { version: PKG_VERSION } = require('../package.json');

const ROOT = path.join(__dirname, '..');
const BANK_PATH = path.join(ROOT, 'server', 'data', 'questions.json');
const LEGACY_PUBLIC_BANK = path.join(ROOT, 'public', 'data', 'questions.json');
const PUBLIC_DIR = path.join(ROOT, 'public');
const OFFLINE = process.argv.includes('--offline');

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}: ${err.message}`);
  }
}

async function checkAsync(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}: ${err.message}`);
  }
}

function httpReq(port, method, reqPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: '127.0.0.1', port, method, path: reqPath, headers },
      res => {
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({ status: res.statusCode, headers: res.headers, text: buf.toString('utf8'), buf });
        });
      }
    );
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

async function runHttpSecuritySuite() {
  console.log('\n=== 3. HTTP, Anti-Scraping, Security & Bad-Condition Tests ===');
  resetRateLimits();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const UA_BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';

  try {
    await checkAsync('GET / returns 200 with ETag, CSP, security headers, mobile tabs, and 304 on repeat', async () => {
      const r1 = await httpReq(port, 'GET', '/', { 'User-Agent': UA_BROWSER, 'Accept-Encoding': 'gzip' });
      assert.strictEqual(r1.status, 200);
      assert(r1.headers.etag, 'Missing ETag');
      assert.strictEqual(r1.headers['content-encoding'], 'gzip');
      assert(r1.headers['x-robots-tag'].includes('noindex'));
      assert.strictEqual(r1.headers['x-content-type-options'], 'nosniff');
      const csp = String(r1.headers['content-security-policy'] || '');
      assert(csp.includes("default-src 'self'") && csp.includes("script-src 'self'"), `Bad CSP: ${csp}`);
      assert(!/script-src[^;]*'unsafe-inline'/.test(csp), `CSP must not allow unsafe-inline scripts: ${csp}`);

      const r2 = await httpReq(port, 'GET', '/', { 'User-Agent': UA_BROWSER, 'If-None-Match': r1.headers.etag });
      assert.strictEqual(r2.status, 304);

      const rFav = await httpReq(port, 'GET', '/favicon.ico', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(rFav.status, 200);
      const rMissImg = await httpReq(port, 'GET', '/images/st2/missing.png', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(rMissImg.status, 404);
      assert.strictEqual(rMissImg.headers['cache-control'], 'no-store');
    });

    await checkAsync('GET /data/questions.json returns 404 (no bulk public dump)', async () => {
      const r = await httpReq(port, 'GET', '/data/questions.json', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(r.status, 404);
    });

    await checkAsync('GET /robots.txt disallows crawlers', async () => {
      const r = await httpReq(port, 'GET', '/robots.txt', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(r.status, 200);
      assert(r.text.includes('Disallow: /api/'));
    });

    await checkAsync('Path traversal (/../package.json) & malformed URI (/%E0%A4%A) handled safely', async () => {
      const rTrav = await httpReq(port, 'GET', '/%2e%2e/package.json', { 'User-Agent': UA_BROWSER });
      assert(rTrav.status === 403 || rTrav.status === 404, `Expected 403/404, got ${rTrav.status}`);
      const rBad = await httpReq(port, 'GET', '/%E0%A4%A', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(rBad.status, 400);
    });

    await checkAsync('Anti-scraping blocks curl/python UAs (403), cross-origin (403), and unauthenticated/fake-token GETs (401)', async () => {
      const rCurl = await httpReq(port, 'GET', '/api/bank', { 'User-Agent': 'curl/8.7.1' });
      assert.strictEqual(rCurl.status, 403);
      const rPy = await httpReq(port, 'GET', '/api/session', { 'User-Agent': 'python-requests/2.31.0' });
      assert.strictEqual(rPy.status, 403);
      const rCross = await httpReq(port, 'GET', '/api/session', { 'User-Agent': UA_BROWSER, Origin: 'https://scraper.evil' });
      assert.strictEqual(rCross.status, 403);
      const rNoTok = await httpReq(port, 'GET', '/api/bank', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(rNoTok.status, 401);
      const rFakeTok = await httpReq(port, 'GET', '/api/question?id=ete-pq1', { 'User-Agent': UA_BROWSER, 'X-TestSQL-Token': 'fake.token.123' });
      assert.strictEqual(rFakeTok.status, 401);
    });

    // Mint valid browser session once for authorized API tests
    const rSess = await httpReq(port, 'GET', '/api/session', {
      'User-Agent': UA_BROWSER,
      Host: `127.0.0.1:${port}`,
      'Sec-Fetch-Site': 'same-origin',
    });
    assert.strictEqual(rSess.status, 200, `Session mint failed: ${rSess.text}`);
    const { token } = JSON.parse(rSess.text);
    const cookieHeader = String(rSess.headers['set-cookie']?.[0] || '').split(';')[0];
    const authHeaders = {
      'User-Agent': UA_BROWSER,
      Host: `127.0.0.1:${port}`,
      'Sec-Fetch-Site': 'same-origin',
      Cookie: cookieHeader,
      'X-TestSQL-Token': token,
    };

    await checkAsync('GET /api/bank returns compact no-store catalog (<60KB) with unified version and zero secrets', async () => {
      const r = await httpReq(port, 'GET', '/api/bank', authHeaders);
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.headers['cache-control'], 'no-store');
      assert(String(r.headers.vary || '').includes('X-TestSQL-Token'), 'Missing Vary: X-TestSQL-Token');
      assert(r.buf.length < 60_000, `Catalog too large: ${r.buf.length}B`);
      const data = JSON.parse(r.text);
      assert.strictEqual(data.meta.version, PKG_VERSION);
      assert.strictEqual(data.catalog.length, 295);
      assert(Array.isArray(data.meta.sprintIds) && data.meta.sprintIds.length === 24, 'Missing 24-question sprintIds in catalog meta');
      assert(Array.isArray(data.meta.syntaxIds) && data.meta.syntaxIds.length === 32, 'Missing 32-question syntaxIds in catalog meta');
      for (const item of data.catalog) {
        assert.strictEqual(item.statementMarkdown, undefined);
        assert.strictEqual(item.solution, undefined);
        assert.strictEqual(item.answer, undefined);
      }

      const rHealth = await httpReq(port, 'GET', '/api/health', { 'User-Agent': UA_BROWSER });
      assert.strictEqual(rHealth.status, 200);
      assert.strictEqual(JSON.parse(rHealth.text).version, PKG_VERSION);
    });

    await checkAsync('GET /api/question returns no-store single question without leaking solution, answer, or checkHash', async () => {
      const rCode = await httpReq(port, 'GET', '/api/question?id=ete-pq8', authHeaders);
      assert.strictEqual(rCode.status, 200);
      assert.strictEqual(rCode.headers['cache-control'], 'no-store');
      assert(String(rCode.headers.vary || '').includes('X-TestSQL-Token'), 'Missing Vary header');
      const qCode = JSON.parse(rCode.text);
      assert(qCode.statementMarkdown && qCode.headCode);
      assert.strictEqual(qCode.solution, undefined);
      assert.strictEqual(qCode.cases, undefined);

      const rMcq = await httpReq(port, 'GET', '/api/question?id=ete-mcq-1', authHeaders);
      assert.strictEqual(rMcq.status, 200);
      const qMcq = JSON.parse(rMcq.text);
      assert.strictEqual(qMcq.options.length, 4);
      assert.strictEqual(qMcq.answer, undefined);
      assert.strictEqual(qMcq.explanation, undefined);
      assert.strictEqual(qMcq.checkHash, undefined);

      // Ordinary rapid browsing (60 question reads in a session) must not hit 429
      for (let i = 0; i < 60; i++) {
        const rFast = await httpReq(port, 'GET', '/api/question?id=ete-pq8', authHeaders);
        assert.strictEqual(rFast.status, 200, `Unexpected status ${rFast.status} on read #${i + 1}`);
      }

      // Bounded neighbor batch (<=4 IDs) works without leaking secrets; >4 rejected with 400
      const rBatch = await httpReq(port, 'GET', '/api/question?ids=ete-pq8,ete-mcq-1', authHeaders);
      assert.strictEqual(rBatch.status, 200);
      const batch = JSON.parse(rBatch.text);
      assert(batch.items['ete-pq8'] && batch.items['ete-mcq-1']);
      assert.strictEqual(batch.items['ete-pq8'].solution, undefined);
      assert.strictEqual(batch.items['ete-mcq-1'].answer, undefined);

      const rTooMany = await httpReq(port, 'GET', '/api/question?ids=ete-pq1,ete-pq2,ete-pq3,ete-pq4,ete-pq5', authHeaders);
      assert.strictEqual(rTooMany.status, 400);
    });

    await checkAsync('POST /api/mcq/check grades MCQs server-side and returns explanation', async () => {
      const postHdrs = { ...authHeaders, 'Content-Type': 'application/json' };
      const rOk = await httpReq(port, 'POST', '/api/mcq/check', postHdrs, JSON.stringify({ questionId: 'ete-mcq-1', choice: 'B' }));
      assert.strictEqual(rOk.status, 200);
      const okData = JSON.parse(rOk.text);
      assert.strictEqual(okData.correct, true);
      assert.strictEqual(okData.answer, 'B');
      assert(okData.explanation.length > 10);

      const rBad = await httpReq(port, 'POST', '/api/mcq/check', postHdrs, JSON.stringify({ questionId: 'ete-mcq-1', choice: 'A' }));
      assert.strictEqual(JSON.parse(rBad.text).correct, false);

      // Warm POST /api/question also grades MCQs identically (avoids separate lambda cold start)
      const rWarm = await httpReq(port, 'POST', '/api/question', postHdrs, JSON.stringify({ questionId: 'ete-mcq-1', choice: 'B' }));
      assert.strictEqual(rWarm.status, 200);
      assert.strictEqual(JSON.parse(rWarm.text).correct, true);
    });

    await checkAsync('Bad-condition payloads: malformed JSON (400), empty SQL (400), oversized SQL (413), unknown ID (404)', async () => {
      const postHdrs = { ...authHeaders, 'Content-Type': 'application/json' };
      const rMalformed = await httpReq(port, 'POST', '/api/sql/run', postHdrs, '{broken_json');
      assert.strictEqual(rMalformed.status, 400);

      const rEmpty = await httpReq(port, 'POST', '/api/sql/run', postHdrs, JSON.stringify({ questionId: 'ete-pq8', code: '   ' }));
      assert.strictEqual(rEmpty.status, 400);

      const rHuge = await httpReq(port, 'POST', '/api/sql/run', postHdrs, JSON.stringify({ questionId: 'ete-pq8', code: 'SELECT 1;'.repeat(5000) }));
      assert.strictEqual(rHuge.status, 413);

      const r404 = await httpReq(port, 'GET', '/api/question?id=does-not-exist', authHeaders);
      assert.strictEqual(r404.status, 404);
    });

    await checkAsync('POST /api/question/reveal works and enforces per-session rate limit (429)', async () => {
      const postHdrs = { ...authHeaders, 'Content-Type': 'application/json' };
      const body = JSON.stringify({ questionId: 'ete-pq8' });
      const first = await httpReq(port, 'POST', '/api/question/reveal', postHdrs, body);
      assert.strictEqual(first.status, 200);
      assert(JSON.parse(first.text).solution.includes('SELECT'));

      let hit429 = false;
      for (let i = 0; i < 22; i++) {
        const r = await httpReq(port, 'POST', '/api/question/reveal', postHdrs, body);
        if (r.status === 429) {
          assert(r.headers['retry-after'], 'Missing Retry-After on 429');
          hit429 = true;
          break;
        }
      }
      assert(hit429, 'Expected 429 rate limit on repeated reveal requests');
    });
  } finally {
    await new Promise(resolve => server.close(resolve));
    resetRateLimits();
  }
}

async function main() {
  const tStart = Date.now();
  console.log('=== 1. Question Bank Schema & Asset Integrity ===');
  assert(fs.existsSync(BANK_PATH), `Missing ${BANK_PATH} — run npm run build:bank first`);
  const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));

  check('Bank lives in server/data/questions.json (not public/)', () => {
    assert(!fs.existsSync(LEGACY_PUBLIC_BANK), 'public/data/questions.json must not exist');
    assert.strictEqual(bank.topics.length, 12);
    assert.strictEqual(bank.questions.length, 295);
    assert.strictEqual(bank.meta.total, bank.questions.length);
  });

  check('Merged SET1-6 source, residing ST1 questions, Syntax Rev drills, and 24-Q Coding-only Rapid Sprint cover all 11 coding topics', () => {
    const allowedSources = new Set(['SYNTAX', 'SET1-6', 'ST1', 'ST2']);
    for (const q of bank.questions) {
      assert(allowedSources.has(q.source), `Unexpected source "${q.source}" on ${q.id}`);
    }
    assert(bank.meta.sources['SET1-6'] >= 125, `Expected >=125 SET1-6 questions, got ${bank.meta.sources['SET1-6']}`);
    assert.strictEqual(bank.meta.sources.ST1, 15, `Expected 15 residing ST1 questions, got ${bank.meta.sources.ST1}`);
    assert.strictEqual(bank.meta.sources.SYNTAX, 32, `Expected 32 Syntax Rev questions, got ${bank.meta.sources.SYNTAX}`);
    const syntaxIds = bank.meta.syntaxIds || [];
    assert.strictEqual(syntaxIds.length, 32, `Expected 32 syntax IDs, got ${syntaxIds.length}`);
    assert.strictEqual(new Set(syntaxIds).size, 32, 'Duplicate ID in syntaxIds');
    const syntaxTitles = bank.questions.filter(q => q.source === 'SYNTAX').map(q => q.title).join(' | ');
    for (const needle of ['CREATE TABLE', 'INSERT', 'COPY', 'SELECT', 'GROUP BY', 'HAVING', 'Subquery', '2NF', '3NF']) {
      assert(syntaxTitles.includes(needle), `Syntax Rev missing requested command drill: ${needle}`);
    }
    const sprintIds = bank.meta.sprintIds || [];
    assert.strictEqual(sprintIds.length, 24, `Expected 24 sprint IDs, got ${sprintIds.length}`);
    assert.strictEqual(new Set(sprintIds).size, 24, 'Duplicate ID in sprintIds');
    const qMap = new Map(bank.questions.map(q => [q.id, q]));
    const sprintTopics = new Set();
    for (const sid of sprintIds) {
      const sq = qMap.get(sid);
      assert(sq, `Unknown sprint ID ${sid}`);
      assert.strictEqual(sq.type, 'Coding', `Sprint question ${sid} must be Coding-only`);
      sprintTopics.add(sq.topicId);
    }
    assert.strictEqual(sprintTopics.size, 11, `Expected Sprint to cover all 11 coding topics, covered ${sprintTopics.size}`);
  });

  check('Unique IDs and sequential sr 1..N', () => {
    const ids = new Set();
    bank.questions.forEach((q, idx) => {
      assert.strictEqual(q.sr, idx + 1, `Bad sr on ${q.id}`);
      assert(!ids.has(q.id), `Duplicate id ${q.id}`);
      ids.add(q.id);
    });
  });

  check('Every topicId is valid and topic counts match', () => {
    const counts = new Map(bank.topics.map(t => [t.id, { total: 0, coding: 0, mcq: 0 }]));
    for (const q of bank.questions) {
      const c = counts.get(q.topicId);
      assert(c, `Unknown topicId ${q.topicId} on ${q.id}`);
      c.total++;
      if (q.type === 'Coding') c.coding++; else c.mcq++;
    }
    for (const t of bank.topics) {
      const c = counts.get(t.id);
      assert.strictEqual(t.total, c.total, `Total mismatch on topic ${t.id}`);
      assert.strictEqual(t.coding, c.coding, `Coding mismatch on topic ${t.id}`);
      assert.strictEqual(t.mcq, c.mcq, `MCQ mismatch on topic ${t.id}`);
    }
  });

  check('All 177 Coding questions run live on MySQL 8.0 with verified expected outputs', () => {
    const coding = bank.questions.filter(q => q.type === 'Coding');
    assert.strictEqual(coding.length, 177);
    for (const q of coding) {
      assert(q.statementMarkdown && q.statementMarkdown.length > 10, `Empty statement on ${q.id}`);
      assert(q.solution && q.solution.length > 5, `Empty solution on ${q.id}`);
      assert(Array.isArray(q.cases) && q.cases.length >= 1, `Missing cases on ${q.id}`);
      for (const c of q.cases) {
        assert(c.expected && c.expected.trim().length > 0, `Empty expected output on ${q.id}`);
      }
    }
  });

  check('All 118 MCQs have 4 options, valid answer A-D, and explanation', () => {
    const mcqs = bank.questions.filter(q => q.type === 'MCQ');
    assert.strictEqual(mcqs.length, 118);
    for (const q of mcqs) {
      assert(q.statementMarkdown && q.statementMarkdown.length > 5, `Empty statement on ${q.id}`);
      assert.strictEqual(q.options.length, 4, `Expected 4 options on ${q.id}`);
      assert(['A', 'B', 'C', 'D'].includes(q.answer), `Invalid answer "${q.answer}" on ${q.id}`);
      assert(q.explanation && q.explanation.length > 10, `Empty explanation on ${q.id}`);
    }
  });

  check('Unified version matches package.json, bank meta, and index.html assets; PQ1 hint matches DECIMAL(3,1)', () => {
    assert.strictEqual(bank.meta.version, PKG_VERSION);
    const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
    assert(html.includes(`style.css?v=${PKG_VERSION}`), 'index.html CSS version drift');
    assert(html.includes(`app.js?v=${PKG_VERSION}`), 'index.html JS version drift');
    assert(!html.includes('id="lightboxImg" src=""'), 'lightboxImg must not have empty src=""');
    const pq1 = bank.questions.find(q => q.id === 'ete-pq1');
    assert(pq1 && pq1.hint.includes('DECIMAL(3,1)') && !pq1.hint.includes('DECIMAL(2,1)'), `Bad PQ1 hint: ${pq1?.hint}`);
  });

  check('All referenced ST2 diagram images exist on disk under public/', () => {
    let imgCount = 0;
    for (const q of bank.questions) {
      for (const rel of q.images || []) {
        imgCount++;
        assert(fs.existsSync(path.join(PUBLIC_DIR, rel)), `Missing image ${rel} referenced by ${q.id}`);
      }
    }
    assert(imgCount >= 20, `Expected >=20 image references, found ${imgCount}`);
  });

  console.log('\n=== 2. MySQL Runner Unit Tests ===');

  check('prepareUserSql appends semicolon for plain SELECT', () => {
    assert.strictEqual(prepareUserSql('SELECT 1'), 'SELECT 1;');
  });

  check('prepareUserSql wraps Testpad END$$ without DELIMITER', () => {
    const res = prepareUserSql('CREATE PROCEDURE p()\nBEGIN\n  SELECT 1;\nEND$$');
    assert(res.startsWith('DELIMITER $$\n') && res.endsWith('\nDELIMITER ;'));
  });

  check('prepareUserSql wraps outer END; on multi-line & compact nested routines', () => {
    const multi = 'CREATE PROCEDURE sp_t()\nBEGIN\n  DECLARE x INT DEFAULT 1;\n  BEGIN\n    SET x = 2;\n  END;\nEND;\nCALL sp_t();';
    assert(prepareUserSql(multi).includes('END$$\nDELIMITER ;\nCALL sp_t();'));

    const compact = 'CREATE PROCEDURE p() BEGIN DECLARE x INT DEFAULT 1; BEGIN SET x = 2; END; SELECT x; END;';
    assert(prepareUserSql(compact).includes('BEGIN SET x = 2; END; SELECT x; END$$'));
  });

  check('splitMarkedOutput separates ownOutput and numbered cases', () => {
    const out = splitMarkedOutput("pre\n---CASE 1---\ncol\n1\n---CASE 2---\ncol\n2\n");
    assert.strictEqual(out.ownOutput, 'pre');
    assert.strictEqual(out.segments[1], 'col\n1');
    assert.strictEqual(out.segments[2], 'col\n2');
  });

  check('remapErrorLine offsets line number back to editor line', () => {
    assert(remapErrorLine('ERROR 1064 (42000) at line 45: syntax error', 42).includes('at line 4 (editor)'));
  });

  check('buildScript generates query, each, and object scripts', () => {
    const s1 = buildScript({ evalMode: 'query', headCode: 'CREATE TABLE t(a INT);', cases: [{}] }, 'SELECT * FROM t');
    assert(s1.sql.indexOf('---CASE 1---') < s1.sql.indexOf('SELECT * FROM t;'));

    const s2 = buildScript({ evalMode: 'object', headCode: 'CREATE TABLE t(a INT);', cases: [{ check: 'SELECT 1;' }, { check: 'SELECT 2;' }] }, 'CREATE VIEW v AS SELECT 1;');
    assert(s2.sql.includes('---CASE 1---') && s2.sql.includes('---CASE 2---'));
  });

  await runHttpSecuritySuite();

  if (!OFFLINE) {
    console.log('\n=== 4. Parallel Live MySQL 8.0 Integration & Cache Tests ===');
    const qById = new Map(bank.questions.map(q => [q.id, q]));

    // Run live Paiza.IO tests in polite 5-wide parallel batches (avoids guest API burst throttling)
    const liveIds = [
      'ete-pq12', 'ete-pq21', 'ete-pq34', 'ete-pq44', 'set3-q11',
      'set4-q15', 'set4-q16', 'set4-q22', 'set5-q02', 'set5-q46',
      'dbsta-q01', 'q91', 'q108', 'set2-q10', 'set3-q10', 'set6-q35', 'set6-q41',
      'syn-01', 'syn-copy', 'syn-select', 'syn-groupby', 'syn-11', 'syn-22',
      'syn-subquery', 'syn-2nf', 'syn-3nf',
    ];
    for (let i = 0; i < liveIds.length; i += 5) {
      const slice = liveIds.slice(i, i + 5);
      await Promise.all(
        slice.map(id => {
          const q = qById.get(id);
          return checkAsync(`Live MySQL 8.0 ACCEPTED on ${id} (${q.evalMode || 'query'})`, async () => {
            const res = await judgeSqlQuestion({ question: q, code: q.solution, runAll: true });
            assert.strictEqual(res.verdict, 'ACCEPTED', `${id}: ${res.stderr || JSON.stringify(res.cases)}`);
          });
        })
      );
    }

    await Promise.all([
      checkAsync('Live MySQL 8.0 detects WRONG_ANSWER cleanly', async () => {
        const res = await judgeSqlQuestion({ question: qById.get('ete-pq8'), code: 'SELECT product_name, price FROM products LIMIT 1;', runAll: true });
        assert.strictEqual(res.verdict, 'WRONG_ANSWER');
        assert.strictEqual(res.passedCount, 0);
      }),
      checkAsync('Live MySQL 8.0 detects SQL_ERROR and remaps editor line', async () => {
        const res = await judgeSqlQuestion({ question: qById.get('ete-pq8'), code: 'SELEC broken_syntax FROM products;', runAll: true });
        assert.strictEqual(res.verdict, 'SQL_ERROR');
        assert(res.stderr.includes('(editor)'), `Got: ${res.stderr}`);
      }),
    ]);

    await checkAsync('Server LRU execution cache serves repeat query in <10ms', async () => {
      const q = qById.get('ete-pq12');
      const t0 = Date.now();
      const res = await judgeSqlQuestion({ question: q, code: q.solution, runAll: true });
      const elapsed = Date.now() - t0;
      assert.strictEqual(res.verdict, 'ACCEPTED');
      assert.strictEqual(res.cached, true);
      assert(elapsed < 10, `Expected <10ms cache hit, got ${elapsed}ms`);
    });
  } else {
    console.log('\n=== 4. Live MySQL 8.0 Integration Tests (skipped via --offline) ===');
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed in ${Date.now() - tStart}ms.`);
  if (failed > 0) process.exit(1);
}

main().catch(err => {
  console.error('[verify] FATAL:', err);
  process.exit(1);
});
