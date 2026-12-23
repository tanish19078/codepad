const { spawn } = require('child_process');

const PAIZA_BASE = 'https://api.paiza.io/runners';
const DEFAULT_PRE = 'SET default_storage_engine = InnoDB;\nSET sql_safe_updates = 0;';

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function tidy(str) {
  return String(str || '')
    .replace(/\r/g, '')
    .split('\n')
    .map(line => line.replace(/\s+$/, ''))
    .join('\n')
    .trim();
}

/**
 * Normalize user SQL so students can write stored programs with:
 *   - explicit DELIMITER // or DELIMITER $$
 *   - Testpad-style END$$ or END// without DELIMITER line
 *   - plain BEGIN ... END; compound CREATE PROCEDURE/FUNCTION/TRIGGER
 * Always resets DELIMITER ; afterward so test check queries execute normally.
 */
function prepareUserSql(rawCode) {
  const code = String(rawCode || '').replace(/\r/g, '').trim();
  if (!code) return '';

  // Already specifies DELIMITER explicitly
  if (/^\s*DELIMITER\s+\S+/im.test(code)) {
    return `${code}\nDELIMITER ;`;
  }

  // Uses Testpad-style END$$ without DELIMITER declaration
  if (/END\s*\$\$/i.test(code)) {
    return `DELIMITER $$\n${code}\nDELIMITER ;`;
  }

  // Uses END// without DELIMITER declaration
  if (/END\s*\/\//i.test(code)) {
    return `DELIMITER //\n${code}\nDELIMITER ;`;
  }

  // Compound routine/trigger without custom delimiter: wrap routine block safely
  const isCompoundRoutine =
    /\bCREATE\s+(?:DEFINER\s*=\s*\S+\s+)?(?:PROCEDURE|FUNCTION|TRIGGER)\b/i.test(code) &&
    /\bBEGIN\b/i.test(code);

  if (isCompoundRoutine) {
    // Find the last END; that terminates the routine body (possibly followed by CALL/SELECT statements)
    const replaced = code.replace(/\bEND\s*;/i, 'END$$');
    // Actually match the matching END; for the routine: find last `END;` before any trailing CALL/SELECT or EOF
    const lines = code.split('\n');
    let endIdx = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (/^\s*END\s*;?\s*$/i.test(lines[i])) {
        endIdx = i;
        break;
      }
    }
    if (endIdx !== -1) {
      const before = lines.slice(0, endIdx).join('\n');
      const after = lines.slice(endIdx + 1).join('\n').trim();
      return `DELIMITER $$\n${before}\nEND$$\nDELIMITER ;${after ? '\n' + after : ''}`;
    }
    return `DELIMITER $$\n${replaced}\nDELIMITER ;`;
  }

  // Regular SQL statements: ensure trailing semicolon
  return code.endsWith(';') ? code : `${code};`;
}

/**
 * Build a single MySQL 8.0 script covering selected testcases with CASE markers.
 * Modes:
 *   - query  : setup + mut + marker + userCode          (checks user's own query output)
 *   - each   : setup + mut + userCode + marker + check  (checks DB state after DDL/DML/trigger/tx)
 *   - object : setup + userCode once, then per case: marker + (optional mut) + check
 */
function buildScript(question, userCode, caseIndices) {
  const pre = question.pre || DEFAULT_PRE;
  const setup = (question.headCode || '').trim();
  const mode = question.evalMode || 'query';
  const prepared = prepareUserSql(userCode);
  const cases = Array.isArray(question.cases) && question.cases.length
    ? question.cases
    : [{ label: 'Sample Case', mut: '', check: '', expected: '' }];
  const indices = Array.isArray(caseIndices) && caseIndices.length
    ? caseIndices
    : cases.map((_, i) => i);

  const marker = k => `SELECT '---CASE ${k + 1}---' AS '';\n`;
  let out = `${pre}\n`;
  let userStartLine = null;

  const appendUser = () => {
    if (userStartLine === null) {
      userStartLine = out.split('\n').length;
    }
    out += `${prepared}\n`;
  };

  if (mode === 'object') {
    if (setup) out += `${setup}\n`;
    appendUser();
    for (const k of indices) {
      const c = cases[k];
      out += marker(k);
      if (c.mut && c.mut.trim()) out += `${c.mut.trim()}\n`;
      if (c.check && c.check.trim()) out += `${c.check.trim()}\n`;
    }
  } else if (mode === 'each') {
    for (const k of indices) {
      const c = cases[k];
      if (setup) out += `${setup}\n`;
      if (c.mut && c.mut.trim()) out += `${c.mut.trim()}\n`;
      appendUser();
      out += marker(k);
      if (c.check && c.check.trim()) out += `${c.check.trim()}\n`;
    }
  } else {
    // mode === 'query'
    for (const k of indices) {
      const c = cases[k];
      if (setup) out += `${setup}\n`;
      if (c.mut && c.mut.trim()) out += `${c.mut.trim()}\n`;
      out += marker(k);
      appendUser();
    }
  }

  return { sql: out, userStartLine: userStartLine || 1, indices };
}

function splitMarkedOutput(stdout) {
  const clean = String(stdout || '').replace(/\r/g, '');
  const parts = clean.split(/^---CASE (\d+)---\n/m);
  const segments = {};
  let lastCase = 0;
  for (let i = 1; i < parts.length; i += 2) {
    const caseNum = Number(parts[i]);
    segments[caseNum] = tidy(parts[i + 1] || '');
    lastCase = caseNum;
  }
  return { ownOutput: tidy(parts[0] || ''), segments, lastCase };
}

function remapErrorLine(stderr, userStartLine) {
  if (!stderr) return '';
  return String(stderr)
    .replace(/\r/g, '')
    .replace(/\bat line (\d+)\b/gi, (match, n) => {
      const lineNum = Number(n);
      if (!userStartLine || lineNum < userStartLine) return match;
      const mapped = lineNum - userStartLine + 1;
      return `at line ${mapped} (editor)`;
    })
    .trim();
}

async function runOnPaiza(sql) {
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const createRes = await fetch(`${PAIZA_BASE}/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          source_code: sql,
          language: 'mysql',
          api_key: process.env.PAIZA_API_KEY || 'guest',
        }),
      });
      if (!createRes.ok) {
        throw new Error(`MySQL runner HTTP ${createRes.status}`);
      }
      const created = await createRes.json();
      if (!created || !created.id) {
        throw new Error(created?.error || 'Failed to create MySQL execution job');
      }

      const deadline = Date.now() + 28000;
      while (Date.now() < deadline) {
        await sleep(550);
        const detRes = await fetch(
          `${PAIZA_BASE}/get_details?id=${encodeURIComponent(created.id)}&api_key=${encodeURIComponent(process.env.PAIZA_API_KEY || 'guest')}`
        );
        if (!detRes.ok) throw new Error(`Runner status HTTP ${detRes.status}`);
        const details = await detRes.json();
        if (details.status === 'completed') {
          return {
            engine: 'mysql-8.0-paiza',
            ok: details.result === 'success' && !details.stderr,
            result: details.result || (details.stderr ? 'failure' : 'success'),
            stdout: String(details.stdout || ''),
            stderr: String(details.stderr || ''),
            timeMs: details.time ? Math.round(Number(details.time) * 1000) : null,
            memoryKb: details.memory ? Math.round(Number(details.memory) / 1024) : null,
          };
        }
      }
      throw new Error('MySQL execution timed out');
    } catch (err) {
      lastErr = err;
      if (attempt < 2) await sleep(1200 * (attempt + 1));
    }
  }
  throw lastErr || new Error('MySQL runner unreachable');
}

function runOnLocalMysql(sql) {
  return new Promise((resolve, reject) => {
    const cmd = process.env.MYSQL_LOCAL_CMD || 'mysql';
    const args = [];
    if (process.env.MYSQL_HOST) args.push('-h', process.env.MYSQL_HOST);
    if (process.env.MYSQL_PORT) args.push('-P', process.env.MYSQL_PORT);
    if (process.env.MYSQL_USER) args.push('-u', process.env.MYSQL_USER);
    if (process.env.MYSQL_PASSWORD) args.push(`-p${process.env.MYSQL_PASSWORD}`);
    if (process.env.MYSQL_DATABASE) args.push(process.env.MYSQL_DATABASE);
    args.push('--batch');

    const start = Date.now();
    const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Local MySQL execution timed out'));
    }, 15000);

    child.stdout.on('data', d => { stdout += d.toString(); });
    child.stderr.on('data', d => { stderr += d.toString(); });
    child.on('error', err => { clearTimeout(timer); reject(err); });
    child.on('close', code => {
      clearTimeout(timer);
      const cleanErr = stderr.replace(/^mysql: \[Warning\].*\n?/gm, '').trim();
      resolve({
        engine: 'mysql-local',
        ok: code === 0 && !cleanErr,
        result: code === 0 && !cleanErr ? 'success' : 'failure',
        stdout,
        stderr: cleanErr,
        timeMs: Date.now() - start,
        memoryKb: null,
      });
    });

    child.stdin.write(sql);
    child.stdin.end();
  });
}

async function executeRawSql(sql) {
  if (process.env.MYSQL_LOCAL_CMD || process.env.MYSQL_HOST) {
    return runOnLocalMysql(sql);
  }
  return runOnPaiza(sql);
}

/**
 * Evaluate DCL statements (CREATE USER / GRANT / REVOKE) that hosted sandboxed MySQL blocks.
 */
function evaluateDcl(question, userCode) {
  const code = String(userCode || '').trim();
  const checks = Array.isArray(question.dclChecks) ? question.dclChecks : [];
  const results = checks.map((chk, idx) => {
    const re = new RegExp(chk.pattern, 'i');
    const passed = re.test(code);
    return {
      index: idx + 1,
      label: chk.label || `Clause ${idx + 1}`,
      passed,
      expected: chk.expectText || chk.label,
      actual: passed ? 'Matched in SQL' : 'Missing or syntax mismatch',
    };
  });
  const passedCount = results.filter(r => r.passed).length;
  const allPassed = results.length > 0 && passedCount === results.length;
  return {
    engine: 'dcl-static-verifier',
    dclMode: true,
    verdict: allPassed ? 'ACCEPTED' : 'NEEDS_REVIEW',
    passedCount,
    totalCount: results.length,
    cases: results,
    stdout: allPassed
      ? 'All required DCL privileges and clauses detected. (Hosted MySQL sandboxes restrict CREATE USER/GRANT execution, so DCL questions are verified structurally.)'
      : 'Some required DCL clauses were not matched yet. Compare with the model solution or refine your statements.',
    stderr: '',
  };
}

/**
 * Run arbitrary SQL against a question's pre-loaded schema (Custom Query / Scratchpad mode).
 */
async function runCustomSql({ headCode = '', code = '' }) {
  const setup = String(headCode || '').trim();
  const prepared = prepareUserSql(code);
  const needsGrants = /\b(?:CREATE|DROP|ALTER)\s+USER\b|\b(?:GRANT|REVOKE|SHOW\s+GRANTS)\b/i.test(`${setup}\n${prepared}`);
  const pre = needsGrants ? `${DEFAULT_PRE}\nFLUSH PRIVILEGES;` : DEFAULT_PRE;
  const script = `${pre}\n${setup ? setup + '\n' : ''}SELECT '---CASE 1---' AS '';\n${prepared}\n`;
  const userStartLine = (pre + '\n' + (setup ? setup + '\n' : '') + "SELECT '---CASE 1---' AS '';\n").split('\n').length;

  const raw = await executeRawSql(script);
  const split = splitMarkedOutput(raw.stdout);
  return {
    engine: raw.engine,
    verdict: raw.stderr ? 'SQL_ERROR' : 'EXECUTED',
    stdout: split.segments[1] !== undefined ? split.segments[1] : tidy(raw.stdout),
    stderr: remapErrorLine(raw.stderr, userStartLine),
    timeMs: raw.timeMs,
  };
}

/**
 * Judge user SQL against a question's testcases (caseIndices = [0] for Run, all for Submit).
 */
async function judgeSqlQuestion({ question, code, runAll = true }) {
  if (!code || !String(code).trim()) {
    return {
      verdict: 'EMPTY_CODE',
      passedCount: 0,
      totalCount: (question.cases || []).length,
      cases: [],
      stderr: 'Please write your SQL query before running.',
    };
  }

  if (question.evalMode === 'dcl' || question.norun) {
    return evaluateDcl(question, code);
  }

  const cases = Array.isArray(question.cases) ? question.cases : [];
  if (!cases.length) {
    const custom = await runCustomSql({ headCode: question.headCode || '', code });
    return {
      ...custom,
      passedCount: custom.stderr ? 0 : 1,
      totalCount: 1,
      cases: [
        {
          index: 1,
          label: 'Execution Check',
          passed: !custom.stderr,
          actual: custom.stdout,
          expected: '',
          hidden: false,
        },
      ],
    };
  }

  const targetIndices = runAll ? cases.map((_, i) => i) : [0];
  const { sql, userStartLine, indices } = buildScript(question, code, targetIndices);
  const raw = await executeRawSql(sql);
  const split = splitMarkedOutput(raw.stdout);
  const mappedErr = remapErrorLine(raw.stderr, userStartLine);

  const results = indices.map(k => {
    const c = cases[k];
    const caseNum = k + 1;
    const expected = tidy(c.expected || '');
    const actual = split.segments[caseNum] !== undefined ? split.segments[caseNum] : '';
    const hasRun = split.segments[caseNum] !== undefined;
    const passed = !raw.stderr && hasRun && actual === expected;
    return {
      index: caseNum,
      label: c.label || (caseNum === 1 ? 'Sample Case 1' : `Test Case ${caseNum}`),
      hidden: Boolean(c.hidden),
      mut: c.mut || '',
      check: c.check || '',
      expected: c.hidden ? (passed ? expected : expected) : expected,
      actual,
      passed,
    };
  });

  const passedCount = results.filter(r => r.passed).length;
  let verdict = 'WRONG_ANSWER';
  if (raw.stderr) verdict = 'SQL_ERROR';
  else if (passedCount === results.length) verdict = 'ACCEPTED';

  return {
    engine: raw.engine,
    verdict,
    passedCount,
    totalCount: results.length,
    cases: results,
    ownOutput: split.ownOutput,
    stderr: mappedErr,
    timeMs: raw.timeMs,
  };
}

module.exports = {
  DEFAULT_PRE,
  tidy,
  prepareUserSql,
  buildScript,
  splitMarkedOutput,
  remapErrorLine,
  executeRawSql,
  runCustomSql,
  judgeSqlQuestion,
};
