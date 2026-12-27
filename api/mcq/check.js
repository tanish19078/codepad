const { applyGuard, parseVercelBody, handleMcqCheck, sendJson } = require('../../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'mcq')) return;
  try {
    const out = handleMcqCheck(parseVercelBody(req));
    return sendJson(res, out.status, out.payload);
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: String(err.message || err) });
  }
};
