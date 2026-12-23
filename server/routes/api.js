const fs = require('fs');
const path = require('path');
const { runCustomSql, judgeSqlQuestion } = require('../services/mysql-runner');

const BANK_PATH = path.join(__dirname, '..', '..', 'public', 'data', 'questions.json');

let cachedBank = null;
let cachedMap = new Map();
let cachedMtime = 0;

function loadBank() {
  try {
    const { mtimeMs } = fs.statSync(BANK_PATH);
    if (!cachedBank || mtimeMs !== cachedMtime) {
      cachedBank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      cachedMap = new Map((cachedBank.questions || []).map(q => [String(q.id), q]));
      cachedMtime = mtimeMs;
    }
    return cachedBank;
  } catch (err) {
    console.error('[testsql-api] bank load error:', err.message);
    return { meta: { total: 0, codingCount: 0, mcqCount: 0 }, topics: [], questions: [] };
  }
}

function getQuestionById(id) {
  loadBank();
  return cachedMap.get(String(id)) || null;
}

function getHealth() {
  const bank = loadBank();
  return {
    status: 'ok',
    app: 'TestSQL',
    version: '3.0.0',
    engine: process.env.MYSQL_LOCAL_CMD || process.env.MYSQL_HOST ? 'mysql-local' : 'mysql-8.0-paiza',
    totalQuestions: bank.questions?.length || 0,
    codingCount: bank.meta?.codingCount || 0,
    mcqCount: bank.meta?.mcqCount || 0,
  };
}

async function handleSqlBody(body, runAll) {
  const code = typeof body?.code === 'string' ? body.code : '';
  if (!code.trim()) return { status: 400, payload: { error: 'Missing SQL code' } };

  if (!runAll && body.custom) {
    return { status: 200, payload: await runCustomSql({ headCode: body.headCode || '', code }) };
  }

  const question = getQuestionById(body.questionId);
  if (!question) {
    if (runAll) return { status: 404, payload: { error: 'Unknown questionId' } };
    return { status: 200, payload: await runCustomSql({ headCode: body.headCode || '', code }) };
  }

  return { status: 200, payload: await judgeSqlQuestion({ question, code, runAll }) };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => {
      raw += c;
      if (raw.length > 2 * 1024 * 1024) { reject(new Error('Payload too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw.replace(/^\uFEFF/, '')) : {}); }
      catch { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

const sendJson = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};

async function handleApi(req, res) {
  const urlPath = req.url.split('?')[0];
  if (req.method === 'GET' && urlPath === '/api/health') return sendJson(res, 200, getHealth());
  if (req.method === 'GET' && urlPath === '/api/questions') return sendJson(res, 200, loadBank());
  if (req.method === 'POST' && (urlPath === '/api/sql/run' || urlPath === '/api/sql/submit')) {
    const out = await handleSqlBody(await readJsonBody(req), urlPath === '/api/sql/submit');
    return sendJson(res, out.status, out.payload);
  }
  sendJson(res, 404, { error: 'Not found' });
}

module.exports = { handleApi, loadBank, getHealth, handleSqlBody };
