const { spawn } = require('child_process');
const crypto = require('crypto');

const PAIZA_BASE = 'https://api.paiza.io/runners';
const DEFAULT_PRE = 'SET default_storage_engine = InnoDB;\nSET sql_safe_updates = 0;';
const CACHE_LIMIT = 256;
const execCache = new Map();

const sleep = ms => new Promise(r => setTimeout(r, ms));
const hashSql = s => crypto.createHash('sha256').update(s).digest('hex');

function tidy(str) {
  return String(str || '').replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trim();
}

function cacheSet(key, val) {
  if (execCache.has(key)) execCache.delete(key);
  else if (execCache.size >= CACHE_LIMIT) execCache.delete(execCache.keys().next().value);
  execCache.set(key, val);
}

/**
 * Normalize user SQL so DELIMITER //, Testpad-style END$$/END//, and plain
 * compound CREATE PROCEDURE/FUNCTION/TRIGGER ... BEGIN ... END; all execute cleanly.
 */
function prepareUserSql(rawCode) {
  const code = String(rawCode || '').replace(/\r/g, '').trim();
  if (!code) return '';
  if (/^\s*DELIMITER\s+\S+/im.test(code)) return `${code}\nDELIMITER ;`;
  if (/END\s*\$\$/i.test(code)) return `DELIMITER $$\n${code}\nDELIMITER ;`;
  if (/END\s*\/\//i.test(code)) return `DELIMITER //\n${code}\nDELIMITER ;`;

  const isRoutine =
    /\bCREATE\s+(?:DEFINER\s*=\s*\S+\s+)?(?:PROCEDURE|FUNCTION|TRIGGER)\b/i.test(code) &&
    /\bBEGIN\b/i.test(code);

  if (isRoutine) {
    const lines = code.split('\n');
    let endIdx = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (/^\s*END\s*;?\s*$/i.test(lines[i])) { endIdx = i; break; }
    }
    if (endIdx !== -1) {
      const before = lines.slice(0, endIdx).join('\n');
      const after = lines.slice(endIdx + 1).join('\n').trim();
      return `DELIMITER $$\n${before}\nEND$$\nDELIMITER ;${after ? '\n' + after : ''}`;
    }
    const matches = [...code.matchAll(/\bEND\s*;/gi)];
    if (matches.length) {
      const m = matches[matches.length - 1];
      const after = code.slice(m.index + m[0].length).trim();
      return `DELIMITER $$\n${code.slice(0, m.index)}END$$\nDELIMITER ;${after ? '\n' + after : ''}`;
    }
    return `DELIMITER $$\n${code}\nDELIMITER ;`;
  }

  return code.endsWith(';') ? code : `${code};`;
}

function buildScript(question, userCode, caseIndices) {
  const pre = question.pre || DEFAULT_PRE;
  const setup = (question.headCode || '').trim();
  const mode = question.evalMode || 'query';
  const prepared = prepareUserSql(userCode);
  const cases = Array.isArray(question.cases) && question.cases.length
    ? question.cases
    : [{ label: 'Sample Case', expected: '' }];
  const indices = Array.isArray(caseIndices) && caseIndices.length
    ? caseIndices
    : cases.map((_, i) => i);

  const marker = k => `SELECT '---CASE ${k + 1}---' AS '';\n`;
  let out = `${pre}\n`;
  let userStartLine = null;

  const appendUser = () => {
    if (userStartLine === null) userStartLine = out.split('\n').length;
    out += `${prepared}\n`;
  };

  if (mode === 'object') {
    if (setup) out += `${setup}\n`;
    appendUser();
    for (const k of indices) {
      const c = cases[k];
      out += marker(k);
      if (c.mut?.trim()) out += `${c.mut.trim()}\n`;
      if (c.check?.trim()) out += `${c.check.trim()}\n`;
    }
  } else {
    for (const k of indices) {
      const c = cases[k];
      if (setup) out += `${setup}\n`;
      if (c.mut?.trim()) out += `${c.mut.trim()}\n`;
      if (mode === 'each') {
        appendUser();
        out += marker(k);
        if (c.check?.trim()) out += `${c.check.trim()}\n`;
      } else {
        out += marker(k);
        appendUser();
      }
    }
  }

  return { sql: out, userStartLine: userStartLine || 1, indices };
}

function splitMarkedOutput(stdout) {
  const parts = String(stdout || '').replace(/\r/g, '').split(/^---CASE (\d+)---\n/m);
  const segments = {};
  for (let i = 1; i < parts.length; i += 2) {
    segments[Number(parts[i])] = tidy(parts[i + 1] || '');
  }
  return { ownOutput: tidy(parts[0] || ''), segments };
}

function remapErrorLine(stderr, userStartLine) {
  if (!stderr) return '';
  return String(stderr)
    .replace(/\r/g, '')
    .replace(/\bat line (\d+)\b/gi, (m, n) => {
      const num = Number(n);
      return !userStartLine || num < userStartLine ? m : `at line ${num - userStartLine + 1} (editor)`;
    })
    .trim();
}

async function runOnPaiza(sql) {
  const apiKey = process.env.PAIZA_API_KEY || 'guest';
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${PAIZA_BASE}/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ source_code: sql, language: 'mysql', api_key: apiKey }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error(`MySQL runner HTTP ${res.status}`);
      const created = await res.json();
      if (!created?.id) throw new Error(created?.error || 'Failed to create MySQL job');

      const deadline = Date.now() + 28000;
      let delay = 200;
      while (Date.now() < deadline) {
        await sleep(delay);
        delay = Math.min(420, Math.round(delay * 1.25));
        const detRes = await fetch(
          `${PAIZA_BASE}/get_details?id=${encodeURIComponent(created.id)}&api_key=${encodeURIComponent(apiKey)}`,
          { signal: AbortSignal.timeout(10000) }
        );
        if (!detRes.ok) throw new Error(`Runner status HTTP ${detRes.status}`);
        const d = await detRes.json();
        if (d.status === 'completed') {
          return {
            engine: 'mysql-8.0-paiza',
            ok: d.result === 'success' && !d.stderr,
            stdout: String(d.stdout || ''),
            stderr: String(d.stderr || ''),
            timeMs: d.time ? Math.round(Number(d.time) * 1000) : null,
          };
        }
      }
      throw new Error('MySQL execution timed out');
    } catch (err) {
      lastErr = err;
      if (attempt < 2) await sleep(800 * (attempt + 1));
    }
  }
  throw lastErr || new Error('MySQL runner unreachable');
}

function runOnLocalMysql(sql) {
  return new Promise((resolve, reject) => {
    const args = ['--batch'];
    if (process.env.MYSQL_HOST) args.unshift('-h', process.env.MYSQL_HOST);
    if (process.env.MYSQL_PORT) args.unshift('-P', process.env.MYSQL_PORT);
    if (process.env.MYSQL_USER) args.unshift('-u', process.env.MYSQL_USER);
    if (process.env.MYSQL_PASSWORD) args.unshift(`-p${process.env.MYSQL_PASSWORD}`);
    if (process.env.MYSQL_DATABASE) args.push(process.env.MYSQL_DATABASE);

    const start = Date.now();
    const child = spawn(process.env.MYSQL_LOCAL_CMD || 'mysql', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('Local MySQL timed out')); }, 15000);

    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', err => { clearTimeout(timer); reject(err); });
    child.on('close', code => {
      clearTimeout(timer);
      const cleanErr = stderr.replace(/^mysql: \[Warning\].*\n?/gm, '').trim();
      resolve({
        engine: 'mysql-local',
        ok: code === 0 && !cleanErr,
        stdout,
        stderr: cleanErr,
        timeMs: Date.now() - start,
      });
    });
    child.stdin.end(sql);
  });
}

async function executeRawSql(sql) {
  const key = hashSql(sql);
  if (execCache.has(key)) {
    const hit = execCache.get(key);
    return { ...hit, cached: true, timeMs: 1 };
  }
  const raw = (process.env.MYSQL_LOCAL_CMD || process.env.MYSQL_HOST)
    ? await runOnLocalMysql(sql)
    : await runOnPaiza(sql);
  if ((raw.stdout?.length || 0) <= 65536) cacheSet(key, raw);
  return raw;
}

async function runCustomSql({ headCode = '', code = '' }) {
  const setup = String(headCode || '').trim();
  const prepared = prepareUserSql(code);
  const needsGrants = /\b(?:CREATE|DROP|ALTER)\s+USER\b|\b(?:GRANT|REVOKE|SHOW\s+GRANTS)\b/i.test(`${setup}\n${prepared}`);
  const pre = needsGrants ? `${DEFAULT_PRE}\nFLUSH PRIVILEGES;` : DEFAULT_PRE;
  const header = `${pre}\n${setup ? setup + '\n' : ''}SELECT '---CASE 1---' AS '';\n`;
  const raw = await executeRawSql(`${header}${prepared}\n`);
  const split = splitMarkedOutput(raw.stdout);
  return {
    engine: raw.engine,
    cached: Boolean(raw.cached),
    verdict: raw.stderr ? 'SQL_ERROR' : 'EXECUTED',
    stdout: split.segments[1] !== undefined ? split.segments[1] : tidy(raw.stdout),
    stderr: remapErrorLine(raw.stderr, header.split('\n').length),
    timeMs: raw.timeMs,
  };
}

async function judgeSqlQuestion({ question, code, runAll = true }) {
  if (!code || !String(code).trim()) {
    return { verdict: 'EMPTY_CODE', passedCount: 0, totalCount: (question.cases || []).length, cases: [], stderr: 'Write your SQL query first.' };
  }

  const cases = Array.isArray(question.cases) ? question.cases : [];
  if (!cases.length) {
    const custom = await runCustomSql({ headCode: question.headCode || '', code });
    return {
      ...custom,
      passedCount: custom.stderr ? 0 : 1,
      totalCount: 1,
      cases: [{ index: 1, label: 'Execution Check', passed: !custom.stderr, actual: custom.stdout, expected: '' }],
    };
  }

  const targetIndices = runAll ? cases.map((_, i) => i) : [0];
  const { sql, userStartLine, indices } = buildScript(question, code, targetIndices);
  const raw = await executeRawSql(sql);
  const split = splitMarkedOutput(raw.stdout);

  const results = indices.map(k => {
    const c = cases[k];
    const num = k + 1;
    const expected = tidy(c.expected || '');
    const hasRun = split.segments[num] !== undefined;
    const actual = hasRun ? split.segments[num] : '';
    return {
      index: num,
      label: c.label || (num === 1 ? 'Sample Case 1' : `Test Case ${num}`),
      expected,
      actual,
      passed: !raw.stderr && hasRun && actual === expected,
    };
  });

  const passedCount = results.filter(r => r.passed).length;
  const verdict = raw.stderr ? 'SQL_ERROR' : passedCount === results.length ? 'ACCEPTED' : 'WRONG_ANSWER';

  return {
    engine: raw.engine,
    cached: Boolean(raw.cached),
    verdict,
    passedCount,
    totalCount: results.length,
    cases: results,
    stderr: remapErrorLine(raw.stderr, userStartLine),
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
