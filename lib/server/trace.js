const { trace, classify, AD } = require('./ssrf');
module.exports = async function run(url) {
  const r = await trace(url);
  const ok = !r.error;
  const hops = classify(r.hops, ok);
  let warn = '';
  if (ok) { try { if (AD.test(new URL(r.final).hostname)) warn = 'The final page is on a known ad network domain. Be careful.'; } catch (e) { /* */ } }
  return { hops, final: r.final, status: r.status || null, error: r.error || null, message: r.message || null, warn };
};
