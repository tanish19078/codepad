const { loadBank } = require('../server/routes/api');

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const bank = loadBank();
  res.status(200).json({
    status: 'ok',
    app: 'TestSQL',
    version: '3.0.0',
    engine: 'mysql-8.0-paiza',
    totalQuestions: bank.questions ? bank.questions.length : 0,
    codingCount: bank.meta?.codingCount || 0,
    mcqCount: bank.meta?.mcqCount || 0,
  });
};
