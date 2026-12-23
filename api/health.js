const { getHealth } = require('../server/routes/api');
module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json(getHealth());
};
