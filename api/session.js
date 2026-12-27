const { applyGuard, mintSessionToken, sendJson } = require('../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'session')) return;
  const { token, cookie } = mintSessionToken(req);
  return sendJson(res, 200, { token }, { 'Set-Cookie': cookie });
};
