// GET /:alias -> redirect. Shows a warning page if the destination is on a threat list.
const { redis, hasRedis, handler } = require('../lib/server/util');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (t, body) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><body style="font:16px/1.5 system-ui;max-width:560px;margin:12vh auto;padding:0 20px;color:#17231A"><h1 style="font-size:26px">${t}</h1>${body}<p><a href="/" style="color:#16A34A">Go to Zuno</a></p>`;

module.exports = handler(async (req, res) => {
  const a = String(req.query.a || '').toLowerCase();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!/^[a-z0-9-]{3,30}$/.test(a) || !hasRedis()) return res.status(404).send(page('Link not found', '<p>This short link doesn’t exist.</p>'));
  const raw = await redis(['GET', 'l:' + a]);
  if (!raw) return res.status(404).send(page('Link not found', '<p>This short link doesn’t exist or was removed.</p>'));
  const { u } = JSON.parse(raw);
  redis(['INCR', 'n:' + a]).catch(() => {});
  const key = process.env.SAFE_BROWSING_KEY;
  if (key) {
    try {
      const r = await fetch('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ client: { clientId: 'zuno', clientVersion: '1.0' }, threatInfo: { threatTypes: ['MALWARE','SOCIAL_ENGINEERING','UNWANTED_SOFTWARE'], platformTypes: ['ANY_PLATFORM'], threatEntryTypes: ['URL'], threatEntries: [{ url: u }] } }) });
      const j = await r.json();
      if (j.matches && j.matches.length) return res.status(200).send(page('Warning: this link may be harmful', `<p>The destination is on a known threat list. We don’t recommend opening it.</p><p style="word-break:break-all;color:#B91C2B">${esc(u)}</p>`));
    } catch (e) { /* fail open */ }
  }
  res.setHeader('Location', u);
  res.status(302).end();
}, { methods: ['GET', 'HEAD'], limit: 120 });
