#!/usr/bin/env node
/**
 * Build the unified, topic-wise TestSQL DBMS question bank:
 *   - Merges Chitkara Testpad ETE Set 1 (45 Coding + 10 MCQs)
 *     and Desktop DBMS DBSTA + ST2 banks (53 Coding + 84 MCQs)
 *   - Deduplicates any repeated questions
 *   - Runs all runnable ETE reference solutions on real MySQL 8.0 (Paiza.IO / local MySQL)
 *     to capture verified tabular expected outputs (cached in tools/.cache/ete-expected.json)
 *   - Arranges everything cleanly by the 12 DBMS syllabus topics
 *   - Outputs server/data/questions.json (never publicly served from public/)
 *
 * Usage:
 *   node tools/build-dbms-bank.js           # uses cache for already-verified ETE solutions
 *   node tools/build-dbms-bank.js --refresh # forces fresh MySQL 8.0 execution of all ETE cases
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { version: APP_VERSION } = require('../package.json');
const {
  buildScript,
  executeRawSql,
  splitMarkedOutput,
  tidy,
} = require('../server/services/mysql-runner');
const { TOPICS, ETE_CODING, ETE_MCQS } = require('./sources/ete-set1-solutions');
const { ETE_CODING_STATEMENTS, ETE_MCQ_STATEMENTS } = require('./sources/ete-set1-statements');
const { CURATED_CODING, CURATED_MCQS } = require('./sources/curated-sets-2-3-6');
const { SET4_CODING } = require('./sources/curated-set4');
const { SET5_CODING, SET5_MCQS } = require('./sources/curated-set5');
const { SYNTAX_CODING, SYNTAX_REV_IDS } = require('./sources/curated-syntax-rev');

// 24 high-yield Coding-Only sprint questions covering all 11 coding DBMS syllabus topics
const CODING_SPRINT_IDS = [
  'ete-pq3',   // DDL: CREATE TABLE & Named PK/FK Constraints
  'set5-q02',  // DML: UPDATE ... JOIN Derived Dept Average (MySQL Error 1093 Trap)
  'set6-q01',  // DQL: Conditional Aggregation Pivot & CASE
  'set6-q35',  // DQL: TIMESTAMPDIFF & Multi-Tier CASE
  'set6-q28',  // Joins: Self LEFT JOIN & COALESCE
  'set6-q29',  // Joins: Multi-Table LEFT JOIN, COUNT(col) Trap & CASE
  'ete-pq18',  // Subqueries: Correlated Department Average Subquery
  'set5-q42',  // Subqueries: Filtered Anti-Join with NOT EXISTS
  'set3-q10',  // Set Ops: MySQL 8.0.31+ EXCEPT / NOT EXISTS
  'set6-q41',  // Window Functions: AVG() OVER (PARTITION BY)
  'set5-q46',  // Window Functions: DENSE_RANK() Per-Dept 2nd Highest with Ties
  'ete-pq24',  // Views: Updatable View WITH CHECK OPTION
  'ete-pq21',  // DCL: CREATE USER & Column-Level GRANT
  'ete-pq27',  // Normalization: 3NF Decomposition
  'set3-q20',  // Normalization: BCNF Violation & Decomposition
  'ete-pq38',  // Procedures: IN & Multiple OUT Parameters
  'set4-q06',  // Procedures: IN & INOUT Parameter
  'set4-q15',  // Procedures: LOOP, ITERATE & LEAVE
  'ete-pq34',  // Cursors: CURSOR & NOT FOUND Handler
  'set4-q30',  // Exceptions: SQLEXCEPTION & GET DIAGNOSTICS (ERRNO + MSG)
  'ete-pq42',  // Functions: READS SQL DATA Scalar Function
  'set4-q46',  // Triggers: Paired BEFORE INSERT & BEFORE UPDATE Normalization
  'set4-q13',  // Triggers: AFTER UPDATE State-Transition Audit Trigger
  'set4-q16',  // Transactions: START TRANSACTION, ROLLBACK & RESIGNAL
];

const ROOT = path.join(__dirname, '..');
const ETE_RAW_PATH = path.join(__dirname, 'sources', 'ete-set1-raw.json');
const ST2_PATH = path.join(__dirname, 'sources', 'desktop-st2-bank.json');
const CACHE_DIR = path.join(__dirname, '.cache');
const CACHE_PATH = path.join(CACHE_DIR, 'ete-expected.json');
const OUT_PATH = path.join(ROOT, 'server', 'data', 'questions.json');

const REFRESH = process.argv.includes('--refresh');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex').slice(0, 16);
}

function normalizeEteCodingKey(title) {
  return String(title || '').trim().toUpperCase().replace(/\s+/g, ' ');
}

function normalizeEteMcqKey(title) {
  return String(title || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/MCQ\s+(\d+)/, 'MCQ$1');
}

function extractNumericOrder(str) {
  const m = String(str || '').match(/(\d+)/);
  return m ? Number(m[1]) : 9999;
}

function extractImagesFromMarkdown(md) {
  const imgs = [];
  const re = /!\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(String(md || ''))) !== null) {
    if (!imgs.includes(m[1])) imgs.push(m[1]);
  }
  return imgs;
}

function dedupeSignature(q) {
  const normStmt = String(q.statementMarkdown || '')
    .toLowerCase()
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const normHead = q.type === 'Coding'
    ? String(q.headCode || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 140)
    : '';
  return `${q.type}::${normStmt}::${normHead}`;
}

function loadCache() {
  if (REFRESH) return {};
  try {
    if (fs.existsSync(CACHE_PATH)) {
      return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('[build-bank] ignoring unreadable cache:', err.message);
  }
  return {};
}

function saveCache(cache) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
}

function normalizeOptions(rawOptions) {
  return (rawOptions || []).map((opt, idx) => {
    const label = opt.label || String.fromCharCode(65 + idx);
    const text = typeof opt === 'string'
      ? opt
      : (opt.markdown || opt.text || opt.labelText || '');
    return {
      label: String(label).trim().toUpperCase(),
      markdown: String(text).trim(),
    };
  });
}

async function generateEteExpected(eteCodingItems) {
  const cache = loadCache();
  const runnable = eteCodingItems.filter(q => !q.norun && q.evalMode !== 'dcl');
  const toRun = [];

  for (const q of runnable) {
    const sigPayload = {
      headCode: q.headCode,
      evalMode: q.evalMode,
      solution: q.solution,
      cases: q.cases.map(c => ({ mut: c.mut || '', check: c.check || '' })),
    };
    if (q.pre) sigPayload.pre = q.pre;
    const sig = sha256(JSON.stringify(sigPayload));
    const cached = cache[q.id];
    if (cached && cached.sig === sig && Array.isArray(cached.expected) && cached.expected.length === q.cases.length) {
      q.cases.forEach((c, idx) => {
        c.expected = cached.expected[idx];
      });
    } else {
      toRun.push({ q, sig });
    }
  }

  console.log(
    `[build-bank] ETE runnable coding: ${runnable.length} total, ${runnable.length - toRun.length} cached, ${toRun.length} to execute on MySQL 8.0`
  );

  const failures = [];
  // Run in gentle batches of 2 to stay polite to Paiza.IO rate limits
  for (let i = 0; i < toRun.length; i += 2) {
    const batch = toRun.slice(i, i + 2);
    const results = await Promise.all(
      batch.map(async ({ q, sig }) => {
        const { sql } = buildScript(q, q.solution);
        const raw = await executeRawSql(sql);
        const split = splitMarkedOutput(raw.stdout);
        if (raw.stderr) {
          return { ok: false, id: q.id, title: q.title, err: raw.stderr };
        }
        const expectedList = q.cases.map((_, idx) => {
          const seg = split.segments[idx + 1];
          return seg !== undefined ? tidy(seg) : '';
        });
        if (expectedList.some(exp => !exp)) {
          return {
            ok: false,
            id: q.id,
            title: q.title,
            err: `Empty expected output (raw stdout: ${raw.stdout.slice(0, 200)})`,
          };
        }
        q.cases.forEach((c, idx) => {
          c.expected = expectedList[idx];
        });
        cache[q.id] = { sig, expected: expectedList, engine: raw.engine, verifiedAt: new Date().toISOString() };
        return {
          ok: true,
          id: q.id,
          title: q.title,
          rows: expectedList[0].split('\n').length,
          ms: raw.timeMs,
        };
      })
    );

    for (const r of results) {
      if (r.ok) {
        console.log(`  [OK] ${r.id.padEnd(9)} (${r.rows} lines, ${r.ms ?? '?'}ms) — ${r.title}`);
      } else {
        console.error(`  [FAIL] ${r.id}: ${r.err}`);
        failures.push(r);
      }
    }

    // Persist incremental cache after every batch so progress is never lost
    saveCache(cache);
    if (i + 2 < toRun.length) {
      await sleep(350);
    }
  }

  if (failures.length) {
    throw new Error(`${failures.length} ETE solution(s) failed MySQL 8.0 verification: ${failures.map(f => f.id).join(', ')}`);
  }
}

async function main() {
  const eteRawJson = JSON.parse(fs.readFileSync(ETE_RAW_PATH, 'utf8'));
  const eteRawItems = Array.isArray(eteRawJson) ? eteRawJson : (eteRawJson.questions || []);
  const st2Bank = JSON.parse(fs.readFileSync(ST2_PATH, 'utf8'));

  const eteCoding = [];
  const eteMcqs = [];

  for (const raw of eteRawItems) {
    if (raw.type === 'Coding') {
      const key = normalizeEteCodingKey(raw.title);
      const cfg = ETE_CODING[key];
      if (!cfg) {
        throw new Error(`Missing ETE_CODING solution entry for "${raw.title}" (normalized: "${key}")`);
      }
      const num = extractNumericOrder(key);
      eteCoding.push({
        id: `ete-pq${num}`,
        sourceKey: `ete-pq${num}`,
        source: 'SET1-6',
        sourceLabel: 'Set 1–6',
        sourceOrder: 100 + num,
        topicId: cfg.topicId,
        subTopic: cfg.subTopic,
        title: String(cfg.displayTitle || '').replace(/^ETE\s+/i, 'Set 1 '),
        shortTitle: `Set 1 PQ${num}`,
        type: 'Coding',
        evalMode: cfg.evalMode || 'query',
        norun: Boolean(cfg.norun),
        pre: cfg.pre || undefined,
        statementMarkdown: String(ETE_CODING_STATEMENTS[key] || raw.statementMarkdown || '').trim(),
        headCode: String(raw.headCode || '').trim(),
        hint: cfg.hint || '',
        solution: cfg.solution.trim(),
        dclChecks: cfg.dclChecks || undefined,
        cases: (cfg.cases || []).map(c => ({
          label: c.label || 'Sample Case 1',
          mut: c.mut || '',
          check: c.check || '',
          expected: c.expected || '',
          hidden: Boolean(c.hidden),
        })),
        images: extractImagesFromMarkdown(raw.statementMarkdown),
      });
    } else if (raw.type === 'MCQ') {
      const key = normalizeEteMcqKey(raw.title);
      const cfg = ETE_MCQS[key];
      if (!cfg) {
        throw new Error(`Missing ETE_MCQS answer entry for "${raw.title}" (normalized: "${key}")`);
      }
      const num = extractNumericOrder(key);
      eteMcqs.push({
        id: `ete-mcq-${num}`,
        sourceKey: `ete-mcq-${num}`,
        source: 'SET1-6',
        sourceLabel: 'Set 1–6',
        sourceOrder: 100 + num,
        topicId: cfg.topicId,
        subTopic: cfg.subTopic,
        title: String(cfg.displayTitle || '').replace(/^Practice\s+MCQ/i, 'Set 1 MCQ'),
        shortTitle: `Set 1 MCQ ${num}`,
        type: 'MCQ',
        infoText: 'Choose any one',
        statementMarkdown: String(ETE_MCQ_STATEMENTS[key] || raw.statementMarkdown || '').trim(),
        options: normalizeOptions(raw.options),
        answer: cfg.answer,
        explanation: cfg.explanation,
        images: extractImagesFromMarkdown(raw.statementMarkdown),
      });
    }
  }

  // Sort ETE items numerically before executing/merging
  eteCoding.sort((a, b) => a.sourceOrder - b.sourceOrder);
  eteMcqs.sort((a, b) => a.sourceOrder - b.sourceOrder);

  // Normalize curated Set 2 / Set 3 / Set 4 / Set 5 / Set 6 questions into unified SET1-6 section
  const setOrderOffset = { SET2: 200, SET3: 300, SET4: 400, SET5: 500, SET6: 600, UNIQUE: 0 };
  const curatedCoding = [...CURATED_CODING, ...SET4_CODING, ...SET5_CODING].map(q => ({
    id: q.id,
    sourceKey: q.id,
    source: 'SET1-6',
    sourceLabel: 'Set 1–6',
    sourceOrder: (setOrderOffset[q.source] || 0) + (q.sourceOrder || 0),
    topicId: q.topicId,
    subTopic: q.subTopic || '',
    title: String(q.title || '').trim(),
    shortTitle: String(q.title || '').split(':')[0].trim(),
    type: 'Coding',
    evalMode: q.evalMode || 'query',
    norun: false,
    pre: q.pre || undefined,
    statementMarkdown: String(q.statementMarkdown || '').trim(),
    headCode: String(q.headCode || '').trim(),
    hint: String(q.hint || '').trim(),
    solution: String(q.solution || '').trim(),
    cases: (q.cases || []).map((c, idx) => ({
      label: c.label || `Sample Case ${idx + 1}`,
      mut: c.mut || '',
      check: c.check || '',
      expected: c.expected || '',
      hidden: Boolean(c.hidden),
    })),
    images: extractImagesFromMarkdown(q.statementMarkdown),
  }));

  const syntaxCoding = SYNTAX_CODING.map((q, idx) => ({
    id: q.id,
    sourceKey: q.id,
    source: 'SYNTAX',
    sourceLabel: 'Syntax Rev',
    sourceOrder: q.sourceOrder || (idx + 1),
    topicId: q.topicId,
    subTopic: q.subTopic || '',
    title: String(q.title || '').trim(),
    shortTitle: String(q.title || '').split(':')[0].trim(),
    type: 'Coding',
    evalMode: q.evalMode || 'query',
    norun: false,
    pre: q.pre || undefined,
    statementMarkdown: String(q.statementMarkdown || '').trim(),
    headCode: String(q.headCode || '').trim(),
    hint: String(q.hint || '').trim(),
    solution: String(q.solution || '').trim(),
    cases: (q.cases || []).map((c, caseIdx) => ({
      label: c.label || `Sample Case ${caseIdx + 1}`,
      mut: c.mut || '',
      check: c.check || '',
      expected: c.expected || '',
      hidden: Boolean(c.hidden),
    })),
    images: extractImagesFromMarkdown(q.statementMarkdown),
  }));

  const curatedMcqs = [...CURATED_MCQS, ...SET5_MCQS].map(q => ({
    id: q.id,
    sourceKey: q.id,
    source: 'SET1-6',
    sourceLabel: 'Set 1–6',
    sourceOrder: (setOrderOffset[q.source] || 0) + (q.sourceOrder || 0),
    topicId: q.topicId,
    subTopic: q.subTopic || '',
    title: String(q.title || '').trim(),
    shortTitle: 'Set 1–6 MCQ',
    type: 'MCQ',
    infoText: 'Choose any one',
    statementMarkdown: String(q.statementMarkdown || '').trim(),
    options: normalizeOptions(q.options),
    answer: String(q.answer || '').trim().toUpperCase(),
    explanation: String(q.explanation || '').trim(),
    images: extractImagesFromMarkdown(q.statementMarkdown),
  }));

  // Generate & verify real MySQL 8.0 expected outputs for all runnable Set 1-6 + Syntax Rev coding questions
  await generateEteExpected([...eteCoding, ...curatedCoding, ...syntaxCoding]);

  // Normalize ST1 (formerly DBSTA) / ST2 coding questions
  const st2Coding = (st2Bank.coding || []).map(q => {
    const num = extractNumericOrder(q.sourceKey);
    const source = q.source === 'DBSTA' ? 'ST1' : 'ST2';
    const rawTitle = String(q.title || '').trim();
    const title = source === 'ST1' ? rawTitle.replace(/^DBSTA\b/i, 'ST1') : rawTitle;
    return {
      id: q.sourceKey,
      sourceKey: q.sourceKey,
      source,
      sourceLabel: source === 'ST1' ? 'ST1' : 'ST2 Practice',
      sourceOrder: num,
      topicId: q.topicId,
      subTopic: q.subTopic || '',
      title,
      shortTitle: title.split(':')[0].trim(),
      type: 'Coding',
      evalMode: q.evalMode || 'query',
      norun: Boolean(q.norun),
      statementMarkdown: String(q.statementMarkdown || '').trim(),
      headCode: String(q.headCode || '').trim(),
      hint: String(q.hint || '').trim(),
      solution: String(q.solution || '').trim(),
      cases: (q.cases || []).map((c, idx) => ({
        label: c.label || `Test Case ${idx + 1}`,
        mut: c.mut || '',
        check: c.check || '',
        expected: tidy(c.expected || ''),
        hidden: Boolean(c.hidden),
      })),
      images: extractImagesFromMarkdown(q.statementMarkdown),
    };
  });

  // Normalize ST2 MCQs
  const st2Mcqs = (st2Bank.mcqs || []).map(q => {
    const num = extractNumericOrder(q.sourceKey);
    return {
      id: q.sourceKey,
      sourceKey: q.sourceKey,
      source: 'ST2',
      sourceLabel: 'ST2 Theory',
      sourceOrder: num,
      topicId: q.topicId,
      subTopic: q.subTopic || '',
      title: String(q.title || '').trim(),
      shortTitle: `ST2 Q${num}`,
      type: 'MCQ',
      infoText: q.infoText || 'Choose any one',
      statementMarkdown: String(q.statementMarkdown || '').trim(),
      options: normalizeOptions(q.options),
      answer: String(q.answer || '').trim().toUpperCase(),
      explanation: String(q.explanation || '').trim(),
      images: extractImagesFromMarkdown(q.statementMarkdown),
    };
  });

  // Merge all and deduplicate cleanly (keeping first occurrence: ETE -> SET2/3/6 -> DBSTA -> ST2)
  const combined = [...syntaxCoding, ...eteCoding, ...curatedCoding, ...st2Coding, ...eteMcqs, ...curatedMcqs, ...st2Mcqs];
  const seenSig = new Map();
  const deduped = [];
  const duplicatesRemoved = [];

  for (const q of combined) {
    const sig = dedupeSignature(q);
    if (seenSig.has(sig)) {
      duplicatesRemoved.push({ dropped: q.id, kept: seenSig.get(sig) });
      continue;
    }
    seenSig.set(sig, q.id);
    deduped.push(q);
  }

  // Group and order strictly by TOPICS order; inside each topic:
  // Coding first (SET1-6 -> ST1 -> ST2, numeric), then MCQs (SET1-6 -> ST2, numeric)
  const topicOrderMap = new Map(TOPICS.map(t => [t.id, t.order]));
  const sourceRank = { SYNTAX: 0, 'SET1-6': 1, ST1: 2, ST2: 3 };

  deduped.sort((a, b) => {
    const ta = topicOrderMap.get(a.topicId) ?? 999;
    const tb = topicOrderMap.get(b.topicId) ?? 999;
    if (ta !== tb) return ta - tb;
    if (a.type !== b.type) return a.type === 'Coding' ? -1 : 1;
    const sa = sourceRank[a.source] ?? 9;
    const sb = sourceRank[b.source] ?? 9;
    if (sa !== sb) return sa - sb;
    return (a.sourceOrder || 0) - (b.sourceOrder || 0);
  });

  // Assign global sr and per-topic topicIndex, plus enrich topic counts
  const topicCounts = new Map(TOPICS.map(t => [t.id, { total: 0, coding: 0, mcq: 0 }]));
  const topicTitleMap = new Map(TOPICS.map(t => [t.id, t.title]));
  const sourceCounts = { SYNTAX: 0, 'SET1-6': 0, ST1: 0, ST2: 0 };

  const finalQuestions = deduped.map((q, idx) => {
    const c = topicCounts.get(q.topicId);
    if (!c) throw new Error(`Unknown topicId "${q.topicId}" on question ${q.id}`);
    c.total += 1;
    if (q.type === 'Coding') c.coding += 1;
    else c.mcq += 1;
    sourceCounts[q.source] = (sourceCounts[q.source] || 0) + 1;

    const clean = {
      sr: idx + 1,
      id: q.id,
      topicId: q.topicId,
      subTopic: q.subTopic || undefined,
      source: q.source,
      title: q.title,
      type: q.type,
      statementMarkdown: q.statementMarkdown,
    };
    if (q.images && q.images.length) clean.images = q.images;

    if (q.type === 'Coding') {
      if (q.evalMode && q.evalMode !== 'query') clean.evalMode = q.evalMode;
      if (q.pre) clean.pre = q.pre;
      if (q.headCode) clean.headCode = q.headCode;
      if (q.hint) clean.hint = q.hint;
      clean.solution = q.solution;
      clean.cases = (q.cases || []).map(c => {
        const outCase = { expected: c.expected };
        if (c.label && c.label !== 'Sample Case 1') outCase.label = c.label;
        if (c.mut) outCase.mut = c.mut;
        if (c.check) outCase.check = c.check;
        if (c.hidden) outCase.hidden = true;
        return outCase;
      });
    } else {
      clean.options = q.options;
      clean.answer = q.answer;
      clean.explanation = q.explanation;
    }
    return clean;
  });

  const topicsOut = TOPICS.map(t => ({
    ...t,
    ...topicCounts.get(t.id),
  }));

  const codingCount = finalQuestions.filter(q => q.type === 'Coding').length;
  const mcqCount = finalQuestions.filter(q => q.type === 'MCQ').length;

  // Validate Coding Sprint IDs exist and are Coding-only
  const finalById = new Map(finalQuestions.map(q => [q.id, q]));
  for (const sid of CODING_SPRINT_IDS) {
    const sq = finalById.get(sid);
    if (!sq) throw new Error(`CODING_SPRINT_IDS references unknown question "${sid}"`);
    if (sq.type !== 'Coding') throw new Error(`CODING_SPRINT_IDS must be Coding-only, got "${sid}" (${sq.type})`);
  }

  for (const sid of SYNTAX_REV_IDS) {
    const sq = finalById.get(sid);
    if (!sq) throw new Error(`SYNTAX_REV_IDS references unknown question "${sid}"`);
    if (sq.type !== 'Coding') throw new Error(`SYNTAX_REV_IDS must be Coding-only, got "${sid}" (${sq.type})`);
    if (sq.source !== 'SYNTAX') throw new Error(`SYNTAX_REV_IDS question "${sid}" must use source SYNTAX`);
  }

  const output = {
    meta: {
      app: 'TestSQL',
      version: APP_VERSION,
      generatedAt: new Date().toISOString(),
      total: finalQuestions.length,
      codingCount,
      mcqCount,
      topicCount: topicsOut.length,
      sources: sourceCounts,
      sprintIds: CODING_SPRINT_IDS,
      syntaxIds: SYNTAX_REV_IDS,
      duplicatesRemoved: duplicatesRemoved.length,
    },
    topics: topicsOut,
    questions: finalQuestions,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(output));

  console.log('\n=== TestSQL Bank Built Successfully ===');
  console.log(`Output: ${OUT_PATH}`);
  console.log(`Total: ${finalQuestions.length} (${codingCount} Coding + ${mcqCount} MCQs), Duplicates removed: ${duplicatesRemoved.length}`);
  console.log('Sources:', sourceCounts);
  console.log('\nTopic breakdown:');
  for (const t of topicsOut) {
    console.log(
      `  ${String(t.order).padStart(2, '0')}. ${t.title.padEnd(54)} | Total: ${String(t.total).padStart(2)} (Coding: ${String(t.coding).padStart(2)}, MCQ: ${String(t.mcq).padStart(2)})`
    );
  }
}

main().catch(err => {
  console.error('\n[build-bank] FATAL:', err.message || err);
  process.exit(1);
});
