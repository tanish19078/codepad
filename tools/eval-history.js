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
