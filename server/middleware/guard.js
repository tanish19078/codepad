/**
 * Anti-scraping & API abuse protection middleware for TestSQL.
 * Zero-login browser UX:
 *  - Mints a short-lived HMAC-SHA256 HttpOnly cookie + CSRF header token (/api/session)
 *  - Enforces same-origin (Sec-Fetch-Site / Origin / Referer) & blocks known scraper UAs
 *  - Applies per-IP sliding-window rate limits per endpoint bucket
 */
const crypto = require('crypto');

const SECRET = process.env.TESTSQL_GUARD_SECRET || 'tsql-ephemeral-guard-v1-a8f3c9';
const COOKIE_NAME = 'tsql_s';
const TOKEN_TTL_SEC = 12 * 3600;
const SCRAPER_UA_RE = /\b(curl|wget|python-requests|python-urllib|urllib|scrapy|go-http-client|httpie|axios|node-fetch|undici|okhttp|java\/|libwww-perl|httrack|mechanize|phantomjs|headlesschrome|puppeteer|playwright|selenium|gptbot|claudebot|ccbot|bytespider|ahrefsbot|semrushbot)\b/i;

const RATE_LIMITS = {
  session: { limit: 40, windowMs: 60_000 },
  catalog: { limit: 60, windowMs: 60_000 },
  question: { limit: 180, windowMs: 60_000 },
  reveal: { limit: 20, windowMs: 60_000 },
  mcq: { limit: 90, windowMs: 60_000 },
  sql: { limit: 30, windowMs: 60_000 },
};

const IP_BACKSTOP_MULTIPLIER = 4;

const buckets = new Map();

function hmac(input) {
  return crypto.createHmac('sha256', SECRET).update(input).digest('hex').slice(0, 24);
}

function uaHash(req) {
  return crypto.createHash('sha256').update(String(req.headers['user-agent'] || '')).digest('hex').slice(0, 12);
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'local';
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

function isScraperUa(req) {
  const ua = String(req.headers['user-agent'] || '').trim();
  if (!ua) return true;
  return SCRAPER_UA_RE.test(ua);
}

function isSameOrigin(req) {
  const host = String(req.headers.host || '').toLowerCase();
  const sfs = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (sfs && sfs !== 'same-origin' && sfs !== 'same-site' && sfs !== 'none') return false;

  for (const hdr of [req.headers.origin, req.headers.referer]) {
    if (!hdr) continue;
    try {
      const u = new URL(hdr);
      if (host && u.host.toLowerCase() !== host) return false;
    } catch {
      return false;
    }
  }
  return true;
}

function checkRateLimitKey(key, limit, windowMs) {
  const now = Date.now();
  let hits = buckets.get(key) || [];
  hits = hits.filter(t => now - t < windowMs);

  if (hits.length >= limit) {
    buckets.set(key, hits);
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000));
    return { ok: false, retryAfter };
  }

  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 2000) {
    for (const [k, arr] of buckets) {
      if (!arr.length || now - arr[arr.length - 1] > 120_000) buckets.delete(k);
    }
  }
  return { ok: true };
}

function checkRateLimit(req, bucketName, sessionNonce = '') {
  const cfg = RATE_LIMITS[bucketName] || RATE_LIMITS.question;
  if (sessionNonce) {
    const sessRl = checkRateLimitKey(`s:${bucketName}:${sessionNonce}`, cfg.limit, cfg.windowMs);
    if (!sessRl.ok) return sessRl;
    // Generous per-IP backstop prevents abuse across freshly minted sessions on shared NAT Wi-Fi
    return checkRateLimitKey(`ip:${bucketName}:${clientIp(req)}`, cfg.limit * IP_BACKSTOP_MULTIPLIER, cfg.windowMs);
  }
  return checkRateLimitKey(`ip:${bucketName}:${clientIp(req)}`, cfg.limit, cfg.windowMs);
}

function mintSessionToken(req) {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SEC;
  const nonce = crypto.randomBytes(8).toString('hex');
  const expHex = exp.toString(16);
  const sig = hmac(`${expHex}.${nonce}.${uaHash(req)}`);
  const token = `${expHex}.${nonce}.${sig}`;
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  const cookie = `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${TOKEN_TTL_SEC}${secure}`;
  return { token, cookie };
}

function verifyToken(req, token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expHex, nonce, sig] = parts;
  const exp = parseInt(expHex, 16);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = hmac(`${expHex}.${nonce}.${uaHash(req)}`);
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

function guardSessionMint(req) {
  if (isScraperUa(req)) return { ok: false, status: 403, error: 'Automated scraping clients are not allowed.' };
  if (!isSameOrigin(req)) return { ok: false, status: 403, error: 'Cross-origin session request rejected.' };
  const rl = checkRateLimit(req, 'session');
  if (!rl.ok) return { ok: false, status: 429, retryAfter: rl.retryAfter, error: 'Too many requests. Please slow down.' };
  return { ok: true };
}

function guardApiRequest(req, bucketName) {
  if (isScraperUa(req)) return { ok: false, status: 403, error: 'Automated scraping clients are not allowed.' };
  if (!isSameOrigin(req)) return { ok: false, status: 403, error: 'Cross-origin API access is forbidden.' };

  const cookies = parseCookies(req);
  const cookieToken = cookies[COOKIE_NAME];
  const headerToken = String(req.headers['x-testsql-token'] || '');
  if (!cookieToken || !headerToken || cookieToken !== headerToken || !verifyToken(req, cookieToken)) {
    return { ok: false, status: 401, error: 'Missing or expired session token. Reload the page to continue.' };
  }

  const sessionNonce = cookieToken.split('.')[1] || '';
  const rl = checkRateLimit(req, bucketName, sessionNonce);
  if (!rl.ok) return { ok: false, status: 429, retryAfter: rl.retryAfter, error: 'Rate limit exceeded. Please wait a moment.' };
  return { ok: true };
}

function resetRateLimits() {
  buckets.clear();
}

module.exports = {
  mintSessionToken,
  guardSessionMint,
  guardApiRequest,
  isScraperUa,
  isSameOrigin,
  resetRateLimits,
};
