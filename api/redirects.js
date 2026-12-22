const { handler, err } = require('../lib/server/util');
const run = require('../lib/server/trace');
module.exports = handler(async (req, res) => {
  const url = req.body && req.body.url;
  if (!url) throw err('invalid', 'Add a link first.');
  res.status(200).json(await run(url));
}, { limit: 20 });
