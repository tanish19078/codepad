const { getHealth, sendJson } = require('../server/routes/api');
module.exports = (req, res) => sendJson(res, 200, getHealth());
