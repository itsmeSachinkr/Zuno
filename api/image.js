// POST: detect an image at a URL. GET ?dl=1&u=: stream it as a download (SSRF-safe, size-capped, no SVG).
const { handler, err } = require('../lib/server/util');
const { trace } = require('../lib/server/ssrf');
const MAX = 15 * 1024 * 1024;
const OK = /^image\/(jpeg|png|gif|webp|avif|bmp)$/i;

module.exports = handler(async (req, res) => {
  if (req.method === 'POST') {
    const r = await trace(req.body && req.body.url);
    if (r.error) throw err(r.error, r.message);
    const ct = String(r.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (r.status >= 400) throw err('status', `The server answered with an error (HTTP ${r.status}).`);
    if (!OK.test(ct)) throw err('notimage', ct ? `That link is not a supported image (it is ${ct}). JPG, PNG, GIF, WebP, AVIF and BMP are supported.` : 'That link is not a supported image.');
    const len = +r.headers['content-length'] || null;
    if (len && len > MAX) throw err('toolarge', 'That image is larger than 15 MB.');
    return res.status(200).json({ final: r.final, type: ct, bytes: len, hops: r.hops.length - 1 });
  }
  const r = await trace(String(req.query.u || ''), { wantBody: true });
  if (r.error) throw err(r.error, r.message);
  const ct = String(r.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (r.status >= 400 || !OK.test(ct)) { r.res.destroy(); throw err('notimage', 'That link is not a supported image.'); }
  const ext = ct.split('/')[1].replace('jpeg', 'jpg');
  res.setHeader('Content-Type', ct);
  res.setHeader('Content-Disposition', `attachment; filename="zuno-image.${ext}"`);
  res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
  let n = 0;
  r.res.on('data', c => { n += c.length; if (n > MAX) { r.res.destroy(); res.destroy(); } });
  r.res.on('error', () => res.destroy());
  r.res.pipe(res);
}, { methods: ['POST', 'GET'], limit: 20 });
