// Shared helpers: errors, rate limiting, Upstash Redis REST, handler wrapper.
const RURL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const RTOK = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const hasRedis = () => !!(RURL && RTOK);

function err(code, message) { const e = new Error(message); e.code = code; e.zuno = true; return e; }

async function redis(cmd) {
  const r = await fetch(RURL, { method: 'POST', headers: { Authorization: 'Bearer ' + RTOK, 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

const mem = new Map();
async function allow(ip, limit) {
  const win = Math.floor(Date.now() / 60000);
  if (hasRedis()) {
    try {
      const k = `rl:${ip}:${win}`;
      const n = await redis(['INCR', k]);
      if (n === 1) await redis(['EXPIRE', k, 90]);
      return n <= limit;
    } catch (e) { /* fall through to memory */ }
  }
  const k = ip + ':' + win;
  const n = (mem.get(k) || 0) + 1;
  mem.set(k, n);
  if (mem.size > 5000) for (const key of mem.keys()) { if (!key.endsWith(':' + win)) mem.delete(key); }
  return n <= limit;
}

const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
const origin = (req) => `https://${req.headers['x-forwarded-host'] || req.headers.host}`;

function handler(fn, { limit = 30, methods = ['POST'] } = {}) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!methods.includes(req.method)) { res.setHeader('Allow', methods.join(', ')); return res.status(405).json({ error: 'method', message: 'Method not allowed.' }); }
    try {
      if (!(await allow(clientIp(req), limit))) return res.status(429).json({ error: 'rate', message: 'Too many requests. Please wait a minute and try again.' });
      await fn(req, res);
    } catch (e) {
      if (e && e.zuno) return res.status(e.status || 400).json({ error: e.code, message: e.message });
      console.error(e);
      res.status(500).json({ error: 'server', message: 'Something went wrong on our side. Please try again.' });
    }
  };
}

module.exports = { err, redis, hasRedis, handler, clientIp, origin };
