const fs = require('fs');
const path = require('path');
const { runCustomSql, judgeSqlQuestion } = require('../services/mysql-runner');
const { mintSessionToken, guardSessionMint, guardApiRequest } = require('../middleware/guard');

const BANK_PATH = path.join(__dirname, '..', 'data', 'questions.json');
const MAX_BODY_BYTES = 65_536;
const MAX_SQL_CHARS = 32_768;
const MAX_QUESTION_BATCH = 4;

let cachedBank = null;
let cachedMap = new Map();
let cachedCatalog = null;
let cachedMtime = 0;

function loadBank() {
  try {
    const { mtimeMs } = fs.statSync(BANK_PATH);
    if (!cachedBank || mtimeMs !== cachedMtime) {
      cachedBank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      const qs = cachedBank.questions || [];
      cachedMap = new Map(qs.map(q => [String(q.id), q]));
      cachedCatalog = {
        meta: cachedBank.meta,
        topics: cachedBank.topics || [],
        catalog: qs.map(q => ({
          sr: q.sr,
          id: q.id,
          topicId: q.topicId,
          subTopic: q.subTopic || undefined,
          source: q.source,
          title: q.title,
          type: q.type,
          imgs: q.images?.length ? q.images : undefined,
        })),
      };
      cachedMtime = mtimeMs;
    }
    return cachedBank;
  } catch (err) {
    console.error('[testsql-api] bank load error:', err.message);
    return { meta: { total: 0, codingCount: 0, mcqCount: 0 }, topics: [], questions: [] };
  }
}

function getCatalog() {
  loadBank();
  return cachedCatalog || { meta: { total: 0, codingCount: 0, mcqCount: 0 }, topics: [], catalog: [] };
}

function getQuestionById(id) {
  loadBank();
  return cachedMap.get(String(id || '')) || null;
}

function getHealth() {
  const bank = loadBank();
  return {
    status: 'ok',
    app: 'TestSQL',
    version: '3.1.0',
    engine: process.env.MYSQL_LOCAL_CMD || process.env.MYSQL_HOST ? 'mysql-local' : 'mysql-8.0-paiza',
    totalQuestions: bank.questions?.length || 0,
    codingCount: bank.meta?.codingCount || 0,
    mcqCount: bank.meta?.mcqCount || 0,
  };
}

function mcqCheckHash(id, answer) {
  const s = `tsql-mcq-v1:${id}:${String(answer || '').trim().toUpperCase()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Sanitized single-question payload: NEVER leaks MCQ answer/explanation or Coding model solution/expected outputs.
 */
function getPublicQuestion(id) {
  const q = getQuestionById(id);
  if (!q) return null;
  const base = {
    sr: q.sr,
    id: q.id,
    topicId: q.topicId,
    subTopic: q.subTopic || undefined,
    source: q.source,
    title: q.title,
    type: q.type,
    statementMarkdown: q.statementMarkdown,
    images: q.images,
  };
  if (q.type === 'Coding') {
    base.evalMode = q.evalMode || 'query';
    base.headCode = q.headCode || '';
    base.hint = q.hint || '';
    base.caseCount = (q.cases || []).length;
    base.caseLabels = (q.cases || []).map((c, i) => c.label || (i === 0 ? 'Sample Case 1' : `Test Case ${i + 1}`));
  } else {
    base.options = q.options || [];
    base.checkHash = mcqCheckHash(q.id, q.answer);
  }
  return base;
}

function handleQuestionQuery(searchParams) {
  const rawIds = searchParams.get('ids');
  if (rawIds !== null) {
    const ids = [...new Set(String(rawIds).split(',').map(s => s.trim()).filter(Boolean))];
    if (!ids.length) return { status: 400, payload: { error: 'Missing question ids' } };
    if (ids.length > MAX_QUESTION_BATCH) {
      return { status: 400, payload: { error: `Batch size exceeds limit of ${MAX_QUESTION_BATCH}` } };
    }
    const items = {};
    for (const qid of ids) {
      const q = getPublicQuestion(qid);
      if (q) items[qid] = q;
    }
    return { status: 200, payload: { items } };
  }

  const id = searchParams.get('id');
  const q = getPublicQuestion(id);
  if (!q) return { status: 404, payload: { error: 'Question not found' } };
  return { status: 200, payload: q };
}

function handleReveal(body) {
  const q = getQuestionById(body?.questionId);
  if (!q || q.type !== 'Coding') return { status: 404, payload: { error: 'Unknown coding question' } };
  return {
    status: 200,
    payload: {
      id: q.id,
      solution: q.solution || '',
      cases: (q.cases || []).map((c, i) => ({
        label: c.label || (i === 0 ? 'Sample Case 1' : `Test Case ${i + 1}`),
        check: c.check || '',
        expected: c.expected || '',
      })),
    },
  };
}

function handleMcqCheck(body) {
  const q = getQuestionById(body?.questionId);
  if (!q || q.type !== 'MCQ') return { status: 404, payload: { error: 'Unknown MCQ question' } };
  const choice = String(body?.choice || '').trim().toUpperCase();
  if (!['A', 'B', 'C', 'D'].includes(choice)) {
    return { status: 400, payload: { error: 'Choice must be A, B, C, or D' } };
  }
  return {
    status: 200,
    payload: {
      id: q.id,
      choice,
      correct: choice === q.answer,
      answer: q.answer,
      explanation: q.explanation || '',
    },
  };
}

async function handleSqlBody(body, runAll) {
  const code = typeof body?.code === 'string' ? body.code : '';
  if (!code.trim()) return { status: 400, payload: { error: 'Missing SQL code' } };
  if (code.length > MAX_SQL_CHARS) {
    return { status: 413, payload: { error: `SQL exceeds ${MAX_SQL_CHARS} character limit` } };
  }

  const question = getQuestionById(body?.questionId);
  if (!runAll && body?.custom) {
    // Always source schema from trusted server question when questionId is provided
    const headCode = question ? (question.headCode || '') : String(body?.headCode || '').slice(0, MAX_SQL_CHARS);
    return { status: 200, payload: await runCustomSql({ headCode, code }) };
  }

  if (!question) {
    if (runAll) return { status: 404, payload: { error: 'Unknown questionId' } };
    return { status: 200, payload: await runCustomSql({ headCode: String(body?.headCode || '').slice(0, MAX_SQL_CHARS), code }) };
  }

  return { status: 200, payload: await judgeSqlQuestion({ question, code, runAll }) };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => {
      raw += c;
      if (raw.length > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.statusCode = 413;
        reject(err);
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw.replace(/^\uFEFF/, '')) : {}); }
      catch {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    ...extraHeaders,
  };
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    return res.status(status).json(data);
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

function parseVercelBody(req) {
  if (req.body === undefined || req.body === null) return {};
  if (typeof req.body === 'string') {
    if (req.body.length > MAX_BODY_BYTES) {
      const err = new Error('Payload too large');
      err.statusCode = 413;
      throw err;
    }
    try { return req.body ? JSON.parse(req.body) : {}; }
    catch {
      const err = new Error('Invalid JSON body');
      err.statusCode = 400;
      throw err;
    }
  }
  const serialized = JSON.stringify(req.body);
  if (serialized.length > MAX_BODY_BYTES) {
    const err = new Error('Payload too large');
    err.statusCode = 413;
    throw err;
  }
  return req.body;
}

function applyGuard(req, res, bucket) {
  const g = bucket === 'session' ? guardSessionMint(req) : guardApiRequest(req, bucket);
  if (!g.ok) {
    const hdrs = g.retryAfter ? { 'Retry-After': String(g.retryAfter) } : {};
    sendJson(res, g.status, { error: g.error }, hdrs);
    return false;
  }
  return true;
}

async function handleApi(req, res) {
  const parsedUrl = new URL(req.url, 'http://localhost');
  const urlPath = parsedUrl.pathname;

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, getHealth());
  }

  if (req.method === 'GET' && urlPath === '/api/session') {
    if (!applyGuard(req, res, 'session')) return;
    const { token, cookie } = mintSessionToken(req);
    return sendJson(res, 200, { token }, { 'Set-Cookie': cookie });
  }

  if (req.method === 'GET' && urlPath === '/api/bank') {
    if (!applyGuard(req, res, 'catalog')) return;
    return sendJson(res, 200, getCatalog(), { 'Cache-Control': 'private, max-age=120' });
  }

  if (req.method === 'GET' && urlPath === '/api/question') {
    if (!applyGuard(req, res, 'question')) return;
    const out = handleQuestionQuery(parsedUrl.searchParams);
    const hdrs = out.status === 200 ? { 'Cache-Control': 'private, max-age=600' } : {};
    return sendJson(res, out.status, out.payload, hdrs);
  }

  if (req.method === 'POST' && urlPath === '/api/question/reveal') {
    if (!applyGuard(req, res, 'reveal')) return;
    const body = await readJsonBody(req);
    const out = handleReveal(body);
    return sendJson(res, out.status, out.payload);
  }

  if (req.method === 'POST' && (urlPath === '/api/mcq/check' || urlPath === '/api/question')) {
    if (!applyGuard(req, res, 'mcq')) return;
    const body = await readJsonBody(req);
    const out = handleMcqCheck(body);
    return sendJson(res, out.status, out.payload);
  }

  if (req.method === 'POST' && (urlPath === '/api/sql/run' || urlPath === '/api/sql/submit')) {
    if (!applyGuard(req, res, 'sql')) return;
    const body = await readJsonBody(req);
    const out = await handleSqlBody(body, urlPath === '/api/sql/submit');
    return sendJson(res, out.status, out.payload);
  }

  sendJson(res, 404, { error: 'Not found' });
}

module.exports = {
  handleApi,
  loadBank,
  getCatalog,
  getHealth,
  getPublicQuestion,
  handleQuestionQuery,
  handleReveal,
  handleMcqCheck,
  handleSqlBody,
  parseVercelBody,
  applyGuard,
  sendJson,
  mintSessionToken,
};
