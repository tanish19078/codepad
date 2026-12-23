const { runCustomSql, judgeSqlQuestion } = require('../../server/services/mysql-runner');
const { loadBank } = require('../../server/routes/api');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const code = typeof body.code === 'string' ? body.code : '';
    if (!code.trim()) return res.status(400).json({ error: 'Missing SQL code' });

    if (body.custom) {
      const result = await runCustomSql({ headCode: body.headCode || '', code });
      return res.status(200).json(result);
    }

    const bank = loadBank();
    const question = (bank.questions || []).find(q => String(q.id) === String(body.questionId));
    if (!question) {
      const result = await runCustomSql({ headCode: body.headCode || '', code });
      return res.status(200).json(result);
    }

    const result = await judgeSqlQuestion({ question, code, runAll: false });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) });
  }
};
