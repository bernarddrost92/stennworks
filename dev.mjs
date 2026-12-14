// Lokale testserver: statische bestanden + /api-functies, zoals op Vercel.
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.txt': 'text/plain' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  try {
    if (u.pathname.startsWith('/api/')) {
      const name = u.pathname.slice(5).replace(/[^\w-]/g, '');
      const mod = await import(path.join(root, 'api', name + '.js'));
      const fn = mod[req.method];
      if (!fn) { res.writeHead(405); return res.end(); }
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = new Request(u.href.replace('http://localhost', `http://localhost:${port}`), { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
      const out = await fn(r);
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    let p = u.pathname === '/' ? '/index.html' : u.pathname;
    if (!path.extname(p)) p += '.html';
    const f = path.join(root, path.normalize(p));
    if (!f.startsWith(root) || f.includes('node_modules') || f.includes('/api/')) throw 0;
    const buf = await fs.readFile(f);
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(buf);
  } catch (e) { if (e) console.error(e); res.writeHead(404); res.end('niet gevonden'); }
}).listen(+(process.env.PORT || 3300));
const port = +(process.env.PORT || 3300);
console.log('dev op', port);
