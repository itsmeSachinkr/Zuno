const { handler, err, redis, hasRedis, origin } = require('../lib/server/util');
const { parseUrl, resolveSafe } = require('../lib/server/ssrf');
const RESERVED = new Set(['admin','login','api','about','contact','privacy','terms','test','demo','index','home','static','assets','favicon','robots','sitemap','link-cleaner','link-shortener','redirect-checker','url-unshortener','smart-redirect','link-safety-checker','image-downloader','media-downloader','link-tools','all-tools','instagram-downloader','youtube-downloader','facebook-downloader','tiktok-downloader','x-downloader']);

async function flagged(url) {
  const key = process.env.SAFE_BROWSING_KEY; if (!key) return false;
  try {
    const r = await fetch('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ client: { clientId: 'zuno', clientVersion: '1.0' }, threatInfo: { threatTypes: ['MALWARE','SOCIAL_ENGINEERING','UNWANTED_SOFTWARE'], platformTypes: ['ANY_PLATFORM'], threatEntryTypes: ['URL'], threatEntries: [{ url }] } }) });
    const j = await r.json(); return !!(j.matches && j.matches.length);
  } catch (e) { return false; }
}

module.exports = handler(async (req, res) => {
  if (!hasRedis()) throw Object.assign(err('notconfigured', 'Short links need the database to be connected on the server. Add the Upstash Redis keys in Vercel.'), { status: 503 });
  const b = req.body || {};
  const u = parseUrl(b.url);
  if (!u) throw err('invalid', 'That doesn’t look like a valid http or https link.');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (u.hostname === host) throw err('self', 'That is already a Zuno link.');
  await resolveSafe(u.hostname); // refuse private/internal destinations
  if (await flagged(u.href)) throw err('flagged', 'This destination is on a known threat list, so Zuno won’t shorten it.');
  let alias = String(b.alias || '').trim().toLowerCase();
  const rec = JSON.stringify({ u: u.href, c: Date.now() });
  if (alias) {
    if (!/^[a-z0-9-]{3,30}$/.test(alias)) throw err('alias', 'Use 3 to 30 letters, numbers or hyphens for the custom ending.');
    if (RESERVED.has(alias)) throw err('taken', `“${alias}” is reserved. Try a more specific name.`);
    if ((await redis(['SET', 'l:' + alias, rec, 'NX'])) !== 'OK') throw Object.assign(err('taken', `“${alias}” is already taken. Try another ending.`), { status: 409 });
  } else {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    for (let i = 0; i < 6 && !alias; i++) {
      let a = ''; for (let j = 0; j < 6; j++) a += chars[Math.floor(Math.random() * chars.length)];
      if ((await redis(['SET', 'l:' + a, rec, 'NX'])) === 'OK') alias = a;
    }
    if (!alias) throw Object.assign(err('server', 'Could not create a short link. Try again.'), { status: 500 });
  }
  res.status(200).json({ short: origin(req) + '/' + alias, alias });
}, { limit: 10 });
