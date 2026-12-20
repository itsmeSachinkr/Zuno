const { handler, err } = require('./_lib/util');
const run = require('./_lib/trace');
module.exports = handler(async (req, res) => {
  const url = req.body && req.body.url;
  if (!url) throw err('invalid', 'Add a link first.');
  res.status(200).json(await run(url));
}, { limit: 20 });
