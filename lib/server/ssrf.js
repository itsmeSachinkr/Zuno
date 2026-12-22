// SSRF-safe URL validation and redirect tracing.
// Every hop is validated, DNS is resolved once and the IP is pinned for the connection
// (prevents DNS rebinding), private/loopback/link-local/metadata ranges are blocked,
// no cookies are sent, and hops, time and size are capped.
const dns = require('dns').promises, net = require('net'), http = require('http'), https = require('https');
const { err } = require('./util');
const UA = 'Mozilla/5.0 (compatible; ZunoLinkChecker/1.0)';

function isPrivate(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split('.').map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || (p[0] === 192 && p[1] === 0 && p[2] === 0) ||
      (p[0] === 198 && (p[1] === 18 || p[1] === 19)) || p[0] >= 224;
  }
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    if (l === '::1' || l === '::') return true;
    if (l.startsWith('::ffff:')) { const v4 = l.slice(7); return net.isIPv4(v4) ? isPrivate(v4) : true; }
    return /^f[cd]/.test(l) || /^fe[89ab]/.test(l) || l.startsWith('ff');
  }
  return true;
}

function parseUrl(v) {
  try {
    let s = String(v || '').trim();
    if (!s || s.length > 2048) return null;
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
    const u = new URL(s);
    if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
    const h = u.hostname.replace(/^\[|\]$/g, '');
    if (!h.includes('.') && !net.isIP(h)) return null;
    if (u.port && !['80', '443'].includes(u.port)) return null;
    return u;
  } catch (e) { return null; }
}

async function resolveSafe(host) {
  host = host.replace(/^\[|\]$/g, '');
  const blocked = () => err('blocked', 'That address is private or internal, so Zuno will not connect to it.');
  if (net.isIP(host)) { if (isPrivate(host)) throw blocked(); return { address: host, family: net.isIPv6(host) ? 6 : 4 }; }
  let r;
  try { r = await dns.lookup(host, { all: true }); } catch (e) { throw err('dns', 'Could not find that domain. Check the spelling.'); }
  if (!r.length || r.some(a => isPrivate(a.address))) throw blocked();
  return r[0];
}

function request(u, ip, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const lib = u.protocol === 'https:' ? https : http;
    const req = lib.request({
      protocol: u.protocol, hostname: u.hostname.replace(/^\[|\]$/g, ''), port: u.port || undefined,
      path: u.pathname + u.search, method: 'GET', timeout,
      headers: { 'user-agent': UA, accept: '*/*', 'accept-encoding': 'identity' },
      lookup: (h, o, cb) => (o && o.all) ? cb(null, [{ address: ip.address, family: ip.family }]) : cb(null, ip.address, ip.family)
    }, resolve);
    req.on('timeout', () => req.destroy(err('timeout', 'The server took too long to respond.')));
    req.on('error', e => reject(e.zuno ? e : err('network', 'Could not connect to that server.')));
    req.end();
  });
}

async function trace(input, { max = 10, wantBody = false } = {}) {
  let u = parseUrl(input);
  if (!u) throw err('invalid', 'That doesn’t look like a valid http or https link.');
  const hops = [], seen = new Set();
  for (let i = 0; i <= max; i++) {
    let ip;
    try { ip = await resolveSafe(u.hostname); }
    catch (e) { if (!hops.length) throw e; return { hops, error: e.code, message: e.message, final: null }; }
    if (seen.has(u.href)) return { hops, error: 'loop', message: 'This link redirects in a loop.', final: null };
    seen.add(u.href);
    let res;
    try { res = await request(u, ip); }
    catch (e) { hops.push({ url: u.href, status: 0 }); return { hops, error: e.code || 'network', message: e.message, final: null }; }
    const st = res.statusCode, loc = res.headers.location;
    hops.push({ url: u.href, status: st });
    if (st >= 300 && st < 400 && loc) {
      res.destroy();
      let p = null;
      try { p = parseUrl(new URL(loc, u).href); } catch (e) { /* ignore */ }
      if (!p) return { hops, error: 'unsupported', message: 'A redirect points to a link type Zuno does not follow.', final: null };
      u = p; continue;
    }
    if (wantBody) return { hops, final: u.href, status: st, headers: res.headers, res };
    res.destroy();
    return { hops, final: u.href, status: st, headers: res.headers };
  }
  return { hops, error: 'toomany', message: 'Too many redirects (more than 10).', final: null };
}

const AD = /(^|\.)(doubleclick\.net|googlesyndication\.com|googleadservices\.com|adservice\.google\.com|adsrvr\.org|taboola\.com|outbrain\.com|popads\.net|propellerads\.com|adf\.ly|linkvertise\.com|shorte\.st|ouo\.io|exe\.io|bc\.vc|adfoc\.us|clickadu\.com|exoclick\.com|trafficjunky\.com|popcash\.net|adcash\.com|revcontent\.com|mgid\.com)$/i;
const TRK = /(^|\.)(googleadservices\.com|facebook\.com\/tr|clicks\.mailchimp|list-manage\.com|sendgrid\.net|mandrillapp\.com|hubspotlinks\.com|t\.co|mailtrack\.io|awin1\.com|shareasale\.com|linksynergy\.com|impact\.com|cj\.com|dpbolvw\.net|anrdoezrs\.net|tkqlhce\.com|jdoqocy\.com|kqzyfj\.com|doubleclick\.net)$/i;
const SHORT = /^(bit\.ly|t\.co|tinyurl\.com|goo\.gl|ow\.ly|is\.gd|buff\.ly|rb\.gy|cutt\.ly|lnkd\.in|s\.id|shorturl\.at|rebrand\.ly)$/i;

function classify(hops, ok) {
  return hops.map((h, i) => {
    let host = ''; try { host = new URL(h.url).hostname.replace(/^www\./, ''); } catch (e) { /* */ }
    const last = i === hops.length - 1;
    let path = ''; try { path = new URL(h.url).pathname; } catch (e) { /* */ }
    let cls;
    if (last && ok) cls = 'destination';
    else if (i === 0 && hops.length > 1 && !AD.test(host) && !TRK.test(host) && !SHORT.test(host)) cls = 'start';
    else if (AD.test(host) || /^(ads?|adserver|pop)\./i.test(host) || /\/(popup|popunder|adclick|ad-click)\b/i.test(path)) cls = 'ad';
    else if (TRK.test(host) || /^(track|tracking|trk|clk|click|clicks|links?|go|redirect|r)\./i.test(host) || /\/(track|tracking|click|redirect|r)\b/i.test(path)) cls = 'tracker';
    else if (SHORT.test(host)) cls = 'shortener';
    else cls = i === 0 ? 'start' : 'unknown';
    return { ...h, host, cls };
  });
}

module.exports = { parseUrl, resolveSafe, trace, classify, isPrivate, AD, SHORT };
