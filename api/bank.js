const { applyGuard, getCatalog, sendJson } = require('../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'catalog')) return;
  return sendJson(res, 200, getCatalog(), { 'Cache-Control': 'no-store', Vary: 'X-TestSQL-Token, Cookie' });
};
