const { applyGuard, parseVercelBody, handleSqlBody, sendJson } = require('../../server/routes/api');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'sql')) return;
  try {
    const out = await handleSqlBody(parseVercelBody(req), false);
    return sendJson(res, out.status, out.payload);
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: String(err.message || err) });
  }
};
