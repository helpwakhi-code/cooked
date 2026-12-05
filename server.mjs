import { createServer } from 'node:http';
import { promises as fs, createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleEnquiries } from './server/enquiries.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

async function sendFile(res, filePath, status = 200) {
  const stat = await fs.stat(filePath);
  res.statusCode = status;
  res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Content-Length', stat.size);
  const immutable = filePath.includes(`${path.sep}assets${path.sep}`);
  res.setHeader(
    'Cache-Control',
    immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=300, must-revalidate',
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/api/enquiries') {
    await handleEnquiries(req, res);
    return;
  }

  if (url.pathname === '/api/health') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }

  const decoded = decodeURIComponent(url.pathname);
  const requested = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(dist, requested);

  if (!filePath.startsWith(dist)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    if (!filePath.endsWith('index.html') && !path.extname(filePath)) {
      filePath = path.join(dist, 'index.html');
    }
    await sendFile(res, filePath);
  } catch {
    try {
      await sendFile(res, path.join(dist, 'index.html'), 404);
    } catch {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found. Run "npm run build" before starting the production server.');
    }
  }
});

server.listen(port, () => {
  console.log(`ARIS ATTORNEYS AT LAW running at http://localhost:${port}`);
});
