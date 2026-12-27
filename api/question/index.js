const { applyGuard, handleQuestionQuery, sendJson } = require('../../server/routes/api');

module.exports = (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!applyGuard(req, res, 'question')) return;
  const sp = new URL(req.url, 'http://localhost').searchParams;
  if (req.query?.id && !sp.has('id')) sp.set('id', req.query.id);
  if (req.query?.ids && !sp.has('ids')) sp.set('ids', req.query.ids);
  const out = handleQuestionQuery(sp);
  const hdrs = out.status === 200 ? { 'Cache-Control': 'private, max-age=600' } : {};
  return sendJson(res, out.status, out.payload, hdrs);
};
