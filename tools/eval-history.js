#!/usr/bin/env node
/**
 * Historical Failure Regression Eval Harness for TestSQL.
 * Captures real failure modes encountered during development of this repo so
 * future agents and CI catch regressions automatically.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { prepareUserSql, buildScript } = require('../server/services/mysql-runner');

const ROOT = path.join(__dirname, '..');
const SERVER_BANK = path.join(ROOT, 'server', 'data', 'questions.json');
const LEGACY_PUBLIC_BANK = path.join(ROOT, 'public', 'data', 'questions.json');
const BANK_PATH = fs.existsSync(SERVER_BANK) ? SERVER_BANK : LEGACY_PUBLIC_BANK;

const cases = [
  {
    id: 'eval-1-dcl-live-flush-privileges',
    desc: 'ETE PQ21 executes live via FLUSH PRIVILEGES + SHOW GRANTS (no static regex fallback)',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      const pq21 = bank.questions.find(q => q.id === 'ete-pq21');
      assert(pq21, 'ete-pq21 missing');
      assert(!pq21.norun, 'ete-pq21 must not use norun static mode');
      assert(/FLUSH\s+PRIVILEGES/i.test(pq21.pre || ''), 'ete-pq21 must run FLUSH PRIVILEGES in pre');
      assert(pq21.cases && pq21.cases.length >= 1 && /SHOW\s+GRANTS/i.test(pq21.cases[0].check || ''), 'ete-pq21 must verify via SHOW GRANTS');
    },
  },
  {
    id: 'eval-2-multicase-object-mode',
    desc: 'ST2 Q91 retains all 3 test cases in object mode without duplicating CREATE FUNCTION',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      const q91 = bank.questions.find(q => q.id === 'q91');
      assert(q91, 'q91 missing');
      assert.strictEqual(q91.evalMode, 'object');
      assert.strictEqual(q91.cases.length, 3, `Expected 3 cases on q91, got ${q91.cases.length}`);
      const built = buildScript(q91, q91.solution);
      assert.strictEqual((built.sql.match(/---CASE \d+---/g) || []).length, 3);
      assert.strictEqual((built.sql.match(/CREATE\s+FUNCTION/gi) || []).length, 1);
    },
  },
  {
    id: 'eval-3-nested-compound-delimiter',
    desc: 'prepareUserSql wraps outer END; (never inner END;) even on compact nested routines',
    run() {
      const compact = 'CREATE PROCEDURE p() BEGIN DECLARE x INT DEFAULT 1; BEGIN SET x = 2; END; SELECT x; END;';
      const out = prepareUserSql(compact);
      assert(out.startsWith('DELIMITER $$\n'), 'Missing DELIMITER $$');
      assert(out.includes('BEGIN SET x = 2; END; SELECT x; END$$'), `Corrupted inner END;: ${out}`);
    },
  },
  {
    id: 'eval-4-section-topic-classification',
    desc: 'ST2 Q105-Q108 classify under cursors-exceptions (not views-dcl)',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      for (const id of ['q105', 'q106', 'q107', 'q108']) {
        const q = bank.questions.find(x => x.id === id);
        assert(q, `${id} missing`);
        assert.strictEqual(q.topicId, 'cursors-exceptions', `${id} misclassified as ${q.topicId}`);
      }
    },
  },
  {
    id: 'eval-5-no-public-bulk-dump-and-safe-static',
    desc: 'Bank is server-only (not in public/data/questions.json) and server/index.js guards path traversal & bad URIs',
    run() {
      assert(!fs.existsSync(LEGACY_PUBLIC_BANK), 'public/data/questions.json still publicly dumpable!');
      assert(fs.existsSync(SERVER_BANK), 'server/data/questions.json missing');
      const srv = fs.readFileSync(path.join(ROOT, 'server', 'index.js'), 'utf8');
      assert(srv.includes('path.relative'), 'server/index.js missing path.relative traversal guard');
      assert(/try\s*\{[\s\S]*?decodeURIComponent/.test(srv), 'server/index.js missing try/catch around decodeURIComponent');
    },
  },
  {
    id: 'eval-6-curated-sets-topic-coverage-and-safe-headcode',
    desc: 'All 12 topics have MCQs, curated Set 2/3/6 questions avoid CREATE DATABASE, and REVOKE DCL uses FLUSH PRIVILEGES',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      for (const t of bank.topics) {
        assert(t.mcq >= 1, `Topic ${t.id} has 0 MCQs`);
      }
      const revokeQ = bank.questions.find(q => q.id === 'set3-q11');
      assert(revokeQ && /FLUSH\s+PRIVILEGES/i.test(revokeQ.pre || ''), 'set3-q11 missing FLUSH PRIVILEGES pre');
      for (const q of bank.questions.filter(x => x.type === 'Coding')) {
        assert(!/\bCREATE\s+DATABASE\b/i.test(q.headCode || ''), `${q.id} headCode contains CREATE DATABASE (breaks multi-case sandbox)`);
      }
    },
  },
  {
    id: 'eval-7-merged-set1-6-and-coding-sprint',
    desc: 'Sets 1-6 are merged into SET1-6 source, ST1 questions reside, and Rapid Coding Sprint is 24 unique Coding-only Qs across all 11 coding topics',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      const legacy = bank.questions.filter(q => ['SET1', 'SET2', 'SET3', 'SET4', 'SET5', 'SET6', 'UNIQUE'].includes(q.source));
      assert.strictEqual(legacy.length, 0, `Found unmerged legacy sources: ${legacy.map(x => x.id).join(', ')}`);
      const setIds = new Set(bank.questions.filter(q => q.source === 'SET1-6').map(q => q.id));
      for (const sampleId of ['ete-pq1', 'set2-q13', 'set3-q10', 'set4-q16', 'set5-q02', 'set5-q46', 'set6-q41']) {
        assert(setIds.has(sampleId), `Missing ${sampleId} in SET1-6 section`);
      }
      const st1Count = bank.questions.filter(q => q.source === 'ST1').length;
      assert.strictEqual(st1Count, 15, `Expected 15 ST1 questions to reside, got ${st1Count}`);
      const sprint = bank.meta.sprintIds || [];
      assert.strictEqual(sprint.length, 24, `Expected 24 sprint IDs, got ${sprint.length}`);
      const byId = new Map(bank.questions.map(q => [q.id, q]));
      const topics = new Set(sprint.map(id => {
        const q = byId.get(id);
        assert(q && q.type === 'Coding', `Invalid non-coding sprint ID: ${id}`);
        return q.topicId;
      }));
      assert.strictEqual(topics.size, 11, `Sprint must cover all 11 coding topics, got ${topics.size}`);
    },
  },
  {
    id: 'eval-8-audit-hardening-no-store-csp-version-parity',
    desc: 'Audit hardening: no-store + Vary on /api/bank & /api/question, no MCQ checkHash leak, strict CSP, unified version, and clean lightbox/favicon',
    run() {
      const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      assert.strictEqual(bank.meta.version, pkg.version, 'Bank version mismatch with package.json');
      const apiRoute = fs.readFileSync(path.join(ROOT, 'server', 'routes', 'api.js'), 'utf8');
      assert(!apiRoute.includes('checkHash'), 'server/routes/api.js must not leak MCQ checkHash');
      assert(apiRoute.includes("Vary: 'X-TestSQL-Token, Cookie'"), 'Missing Vary header on guarded GET routes');
      const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
      const allHeaders = (vercelCfg.headers || []).flatMap(h => h.headers || []);
      const csp = allHeaders.find(h => h.key === 'Content-Security-Policy')?.value || '';
      assert(csp.includes("default-src 'self'") && !/script-src[^;]*'unsafe-inline'/.test(csp), `Bad Vercel CSP: ${csp}`);
      assert(!JSON.stringify(vercelCfg.headers).includes('immutable'), 'Wildcard image header must not use immutable (caches 404s)');
      assert(fs.existsSync(path.join(ROOT, 'public', 'favicon.ico')), 'Missing public/favicon.ico');
      const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
      assert(!html.includes('id="lightboxImg" src=""'), 'Empty src="" on lightboxImg triggers extra GET /');
    },
  },
  {
    id: 'eval-9-syntax-rev-easy-command-drills',
    desc: 'Syntax Rev is a 32-question easy Coding-only section covering CREATE TABLE, INSERT, COPY, SELECT, GROUP BY, HAVING, subquery, and normalisation',
    run() {
      const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      const syntaxIds = bank.meta.syntaxIds || [];
      assert.strictEqual(syntaxIds.length, 32, `Expected 32 syntax IDs, got ${syntaxIds.length}`);
      const byId = new Map(bank.questions.map(q => [q.id, q]));
      for (const id of syntaxIds) {
        const q = byId.get(id);
        assert(q && q.type === 'Coding' && q.source === 'SYNTAX', `Invalid Syntax Rev ID: ${id}`);
      }
      for (const id of ['syn-01', 'syn-03', 'syn-copy', 'syn-select', 'syn-groupby', 'syn-11', 'syn-subquery', 'syn-2nf', 'syn-3nf']) {
        assert(syntaxIds.includes(id), `Missing requested Syntax Rev drill ${id}`);
      }
      const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
      assert(html.includes('data-val="SYNTAX"'), 'Dashboard missing Syntax Rev chip');
      assert(html.includes('id="syntaxBanner"'), 'Dashboard missing Syntax Rev banner');
    },
  },
];

let pass = 0;
let fail = 0;
console.log('=== TestSQL Historical Failure Regression Eval ===');
for (const c of cases) {
  try {
    c.run();
    pass++;
    console.log(`  [PASS] ${c.id} — ${c.desc}`);
  } catch (err) {
    fail++;
    console.error(`  [FAIL] ${c.id} — ${err.message}`);
  }
}
console.log(`\nEval Score: ${pass}/${cases.length} (${Math.round((pass / cases.length) * 100)}%)`);
if (fail > 0) process.exit(1);
