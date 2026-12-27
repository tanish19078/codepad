const { applyGuard, parseVercelBody, handleReveal, sendJson } = require('../../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'reveal')) return;
  try {
    const out = handleReveal(parseVercelBody(req));
    return sendJson(res, out.status, out.payload);
  } catch (err) {
    return sendJson(res, err.statusCode || 500, { error: String(err.message || err) });
  }
};
