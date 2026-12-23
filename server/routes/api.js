const fs = require('fs');
const path = require('path');
const { runCustomSql, judgeSqlQuestion } = require('../services/mysql-runner');

const BANK_PATH = path.join(__dirname, '..', '..', 'public', 'data', 'questions.json');

let cachedBank = null;
let cachedMtime = 0;

function loadBank() {
  try {
    const stat = fs.statSync(BANK_PATH);
    if (!cachedBank || stat.mtimeMs !== cachedMtime) {
      cachedBank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
      cachedMtime = stat.mtimeMs;
    }
    return cachedBank;
  } catch (err) {
    console.error('[testsql-api] failed to load questions.json:', err.message);
    return { meta: { total: 0, codingCount: 0, mcqCount: 0 }, topics: [], questions: [] };
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body.replace(/^\uFEFF/, '')) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function handleApi(req, res) {
  const urlPath = req.url.split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    const bank = loadBank();
    sendJson(res, 200, {
      status: 'ok',
      app: 'TestSQL',
      version: '3.0.0',
      engine: process.env.MYSQL_LOCAL_CMD || process.env.MYSQL_HOST ? 'mysql-local' : 'mysql-8.0-paiza',
      totalQuestions: bank.questions ? bank.questions.length : 0,
      codingCount: bank.meta?.codingCount || 0,
      mcqCount: bank.meta?.mcqCount || 0,
    });
    return;
  }

  if (req.method === 'GET' && urlPath === '/api/questions') {
    sendJson(res, 200, loadBank());
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/sql/run') {
    const body = await readJsonBody(req);
    const code = typeof body.code === 'string' ? body.code : '';
    if (!code.trim()) {
      sendJson(res, 400, { error: 'Missing SQL code' });
      return;
    }

    if (body.custom) {
      const result = await runCustomSql({
        headCode: typeof body.headCode === 'string' ? body.headCode : '',
        code,
      });
      sendJson(res, 200, result);
      return;
    }

    const bank = loadBank();
    const question = (bank.questions || []).find(q => String(q.id) === String(body.questionId));
    if (!question) {
      const result = await runCustomSql({
        headCode: typeof body.headCode === 'string' ? body.headCode : '',
        code,
      });
      sendJson(res, 200, result);
      return;
    }

    const result = await judgeSqlQuestion({ question, code, runAll: false });
    sendJson(res, 200, result);
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/sql/submit') {
    const body = await readJsonBody(req);
    const code = typeof body.code === 'string' ? body.code : '';
    if (!code.trim()) {
      sendJson(res, 400, { error: 'Missing SQL code' });
      return;
    }

    const bank = loadBank();
    const question = (bank.questions || []).find(q => String(q.id) === String(body.questionId));
    if (!question) {
      sendJson(res, 404, { error: 'Unknown questionId' });
      return;
    }

    const result = await judgeSqlQuestion({ question, code, runAll: true });
    sendJson(res, 200, result);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}

module.exports = { handleApi, loadBank };
