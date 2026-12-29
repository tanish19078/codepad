const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { handleApi } = require('./routes/api');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt']);
const SEC_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com https://vitals.vercel-insights.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
};

// In-memory pre-gzipped static cache keyed by absolute path (invalidates on mtimeMs change)
const staticCache = new Map();

function loadStaticAsset(filePath) {
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return null;
  const cached = staticCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs) return cached;

  const raw = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const gz = COMPRESSIBLE.has(ext) ? zlib.gzipSync(raw) : null;
  const etag = `"${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16)}"`;
  const entry = { mtimeMs: stat.mtimeMs, ext, raw, gz, etag };
  staticCache.set(filePath, entry);
  return entry;
}

function serveStatic(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', ...SEC_HEADERS }).end('Bad Request');
    return;
  }

  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.resolve(PUBLIC_DIR, `.${urlPath}`);
  const rel = path.relative(PUBLIC_DIR, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', ...SEC_HEADERS }).end('Forbidden');
    return;
  }

  let asset;
  try {
    asset = loadStaticAsset(filePath);
  } catch {
    asset = null;
  }
  if (!asset) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...SEC_HEADERS }).end('Not Found');
    return;
  }

  const headers = {
    ...SEC_HEADERS,
    'Content-Type': MIME[asset.ext] || 'application/octet-stream',
    ETag: asset.etag,
    'Cache-Control': asset.ext === '.png' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
  };

  if (req.headers['if-none-match'] === asset.etag) {
    res.writeHead(304, headers).end();
    return;
  }

  if (asset.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    headers['Content-Encoding'] = 'gzip';
    headers.Vary = 'Accept-Encoding';
    res.writeHead(200, headers).end(asset.gz);
  } else {
    res.writeHead(200, headers).end(asset.raw);
  }
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) {
    return handleApi(req, res).catch(err => {
      const status = err?.statusCode || 500;
      if (status >= 500) console.error('[testsql-api] error:', err);
      if (!res.headersSent) {
        res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...SEC_HEADERS });
      }
      res.end(JSON.stringify({ error: String(err.message || err) }));
    });
  }
  serveStatic(req, res);
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`TestSQL running at http://localhost:${PORT}`));
}

module.exports = { server };
