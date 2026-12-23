#!/usr/bin/env node
/**
 * Automated verification suite for TestSQL:
 *  1. Schema & integrity audit of public/data/questions.json (all 12 topics, 192 questions, 24 images)
 *  2. Unit tests for server/services/mysql-runner.js
 *  3. Live MySQL 8.0 integration smoke tests across query, each, object, and dcl modes
 *     (skip live tests with --offline)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const {
  prepareUserSql,
  buildScript,
  splitMarkedOutput,
  remapErrorLine,
  judgeSqlQuestion,
} = require('../server/services/mysql-runner');

const ROOT = path.join(__dirname, '..');
const BANK_PATH = path.join(ROOT, 'public', 'data', 'questions.json');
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

async function main() {
  console.log('=== 1. Question Bank Schema & Asset Integrity ===');
  assert(fs.existsSync(BANK_PATH), `Missing ${BANK_PATH} — run npm run build:bank first`);
  const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));

  check('Bank has 12 topics and >= 190 questions', () => {
    assert.strictEqual(bank.topics.length, 12);
    assert(bank.questions.length >= 190, `Expected >=190, got ${bank.questions.length}`);
    assert.strictEqual(bank.meta.total, bank.questions.length);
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
      if (q.type === 'Coding') c.coding++;
      else c.mcq++;
    }
    for (const t of bank.topics) {
      const c = counts.get(t.id);
      assert.strictEqual(t.total, c.total, `Total mismatch on topic ${t.id}`);
      assert.strictEqual(t.coding, c.coding, `Coding mismatch on topic ${t.id}`);
      assert.strictEqual(t.mcq, c.mcq, `MCQ mismatch on topic ${t.id}`);
    }
  });

  check('All Coding questions have statements, solutions, and valid cases/DCL checks', () => {
    const coding = bank.questions.filter(q => q.type === 'Coding');
    assert.strictEqual(coding.length, bank.meta.codingCount);
    for (const q of coding) {
      assert(q.statementMarkdown && q.statementMarkdown.length > 10, `Empty statement on ${q.id}`);
      assert(q.solution && q.solution.length > 5, `Empty solution on ${q.id}`);
      if (q.norun || q.evalMode === 'dcl') {
        assert(Array.isArray(q.dclChecks) && q.dclChecks.length >= 2, `Missing dclChecks on ${q.id}`);
      } else {
        assert(Array.isArray(q.cases) && q.cases.length >= 1, `Missing cases on ${q.id}`);
        for (const c of q.cases) {
          assert(c.expected && c.expected.trim().length > 0, `Empty expected output on ${q.id}`);
        }
      }
    }
  });

  check('All MCQs have 4 options, valid answer A-D, and explanation', () => {
    const mcqs = bank.questions.filter(q => q.type === 'MCQ');
    assert.strictEqual(mcqs.length, bank.meta.mcqCount);
    for (const q of mcqs) {
      assert(q.statementMarkdown && q.statementMarkdown.length > 5, `Empty statement on ${q.id}`);
      assert.strictEqual(q.options.length, 4, `Expected 4 options on ${q.id}`);
      assert(['A', 'B', 'C', 'D'].includes(q.answer), `Invalid answer "${q.answer}" on ${q.id}`);
      assert(q.explanation && q.explanation.length > 10, `Empty explanation on ${q.id}`);
    }
  });

  check('All referenced ST2 diagram images exist on disk under public/', () => {
    let imgCount = 0;
    for (const q of bank.questions) {
      for (const rel of q.images || []) {
        imgCount++;
        const abs = path.join(PUBLIC_DIR, rel);
        assert(fs.existsSync(abs), `Missing image ${rel} referenced by ${q.id}`);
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
    assert(res.startsWith('DELIMITER $$\n'));
    assert(res.endsWith('\nDELIMITER ;'));
  });

  check('prepareUserSql wraps nested compound BEGIN...END; with trailing CALL', () => {
    const src = [
      'CREATE PROCEDURE sp_test()',
      'BEGIN',
      '  DECLARE x INT DEFAULT 1;',
      '  BEGIN',
      '    DECLARE x INT DEFAULT 2;',
      '  END;',
      'END;',
      'CALL sp_test();',
    ].join('\n');
    const res = prepareUserSql(src);
    assert(res.includes('DELIMITER $$'));
    assert(res.includes('END$$\nDELIMITER ;\nCALL sp_test();'));
  });

  check('splitMarkedOutput separates ownOutput and numbered cases', () => {
    const sample = "pre\n---CASE 1---\ncol\n1\n---CASE 2---\ncol\n2\n";
    const out = splitMarkedOutput(sample);
    assert.strictEqual(out.ownOutput, 'pre');
    assert.strictEqual(out.segments[1], 'col\n1');
    assert.strictEqual(out.segments[2], 'col\n2');
  });

  check('remapErrorLine offsets line number back to editor line', () => {
    const mapped = remapErrorLine('ERROR 1064 (42000) at line 45: syntax error', 42);
    assert(mapped.includes('at line 4 (editor)'), `Unexpected mapping: ${mapped}`);
  });

  check('buildScript generates query, each, and object scripts', () => {
    const q1 = { evalMode: 'query', headCode: 'CREATE TABLE t(a INT);', cases: [{ mut: '', check: '' }] };
    const s1 = buildScript(q1, 'SELECT * FROM t');
    assert(s1.sql.indexOf('---CASE 1---') < s1.sql.indexOf('SELECT * FROM t;'));

    const q2 = { evalMode: 'object', headCode: 'CREATE TABLE t(a INT);', cases: [{ check: 'SELECT 1;' }, { check: 'SELECT 2;' }] };
    const s2 = buildScript(q2, 'CREATE VIEW v AS SELECT 1;');
    assert(s2.sql.includes('---CASE 1---'));
    assert(s2.sql.includes('---CASE 2---'));
  });

  await checkAsync('DCL static verifier fallback accepts matching clauses and rejects incomplete SQL', async () => {
    const mockDcl = {
      evalMode: 'dcl',
      norun: true,
      dclChecks: [
        { label: 'CREATE USER', pattern: "CREATE\\s+USER", expectText: 'CREATE USER ...' },
        { label: 'GRANT SELECT', pattern: "GRANT\\s+SELECT", expectText: 'GRANT SELECT ...' },
      ],
    };
    const okRes = await judgeSqlQuestion({ question: mockDcl, code: "CREATE USER 'u'@'localhost'; GRANT SELECT ON t TO 'u'@'localhost';", runAll: true });
    assert.strictEqual(okRes.verdict, 'ACCEPTED');
    const badRes = await judgeSqlQuestion({ question: mockDcl, code: 'GRANT SELECT ON t TO u;', runAll: true });
    assert.strictEqual(badRes.verdict, 'NEEDS_REVIEW');
  });

  if (!OFFLINE) {
    console.log('\n=== 3. Live MySQL 8.0 Integration Tests ===');
    const sampleIds = ['ete-pq12', 'ete-pq21', 'ete-pq34', 'ete-pq44', 'dbsta-q01', 'q91', 'q108'];
    for (const id of sampleIds) {
      const q = bank.questions.find(x => x.id === id);
      await checkAsync(`Live MySQL 8.0 ACCEPTED on ${id} (${q.evalMode})`, async () => {
        assert(q, `Question ${id} not found`);
        const res = await judgeSqlQuestion({ question: q, code: q.solution, runAll: true });
        assert.strictEqual(
          res.verdict,
          'ACCEPTED',
          `${id} got ${res.verdict} (${res.passedCount}/${res.totalCount}): ${res.stderr || JSON.stringify(res.cases)}`
        );
      });
    }

    await checkAsync('Live MySQL 8.0 detects WRONG_ANSWER cleanly', async () => {
      const q = bank.questions.find(x => x.id === 'ete-pq8');
      const res = await judgeSqlQuestion({ question: q, code: 'SELECT product_name, price FROM products LIMIT 1;', runAll: true });
      assert.strictEqual(res.verdict, 'WRONG_ANSWER');
      assert.strictEqual(res.passedCount, 0);
    });

    await checkAsync('Live MySQL 8.0 detects SQL_ERROR and remaps editor line', async () => {
      const q = bank.questions.find(x => x.id === 'ete-pq8');
      const res = await judgeSqlQuestion({ question: q, code: 'SELEC broken_syntax FROM products;', runAll: true });
      assert.strictEqual(res.verdict, 'SQL_ERROR');
      assert(res.stderr.includes('(editor)'), `Expected remapped editor line, got: ${res.stderr}`);
    });
  } else {
    console.log('\n=== 3. Live MySQL 8.0 Integration Tests (skipped via --offline) ===');
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

main().catch(err => {
  console.error('[verify] FATAL:', err);
  process.exit(1);
});
