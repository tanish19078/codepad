const { applyGuard, getPublicQuestion, sendJson } = require('../../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'question')) return;
  const id = req.query?.id || new URL(req.url, 'http://localhost').searchParams.get('id');
  const q = getPublicQuestion(id);
  if (!q) return sendJson(res, 404, { error: 'Question not found' });
  return sendJson(res, 200, q, { 'Cache-Control': 'private, max-age=120' });
};
