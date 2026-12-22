// Google Safe Browsing lookup. Never returns "safe": only whether the URL is on a threat list.
const { handler, err } = require('../lib/server/util');
const { parseUrl } = require('../lib/server/ssrf');
module.exports = handler(async (req, res) => {
  const u = parseUrl(req.body && req.body.url);
  if (!u) throw err('invalid', 'That doesn’t look like a valid link.');
  const key = process.env.SAFE_BROWSING_KEY;
  if (!key) return res.status(200).json({ configured: false, matches: [] });
  const r = await fetch('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' + encodeURIComponent(key), {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      client: { clientId: 'zuno', clientVersion: '1.0' },
      threatInfo: { threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
        platformTypes: ['ANY_PLATFORM'], threatEntryTypes: ['URL'], threatEntries: [{ url: u.href }] } })
  });
  if (!r.ok) throw Object.assign(err('upstream', 'The reputation service did not answer. Try again later.'), { status: 502 });
  const j = await r.json();
  const names = { MALWARE: 'malware', SOCIAL_ENGINEERING: 'phishing or deceptive site', UNWANTED_SOFTWARE: 'unwanted software', POTENTIALLY_HARMFUL_APPLICATION: 'potentially harmful app' };
  res.status(200).json({ configured: true, matches: [...new Set((j.matches || []).map(m => names[m.threatType] || m.threatType))] });
}, { limit: 20 });
