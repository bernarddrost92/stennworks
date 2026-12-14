// Opslag: Vercel Blob (privé) online, een map op schijf bij lokaal testen.
// Elke wijziging aan een bestelling wordt als nieuwe versie opgeslagen
// (orders/<id>/<tijd>.json). Zo is er nooit een verouderde cache en blijft de geschiedenis bewaard.
import { promises as fs } from 'node:fs';
import path from 'node:path';

const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const LOCAL = process.env.LOCAL_STORE || '/tmp/fiv-store';
let blobMod;
const blob = async () => (blobMod ??= await import('@vercel/blob'));

export async function putFile(pathname, body, contentType, opts = {}) {
  if (useBlob) {
    const { put } = await blob();
    await put(pathname, body, {
      access: 'private', contentType, addRandomSuffix: false, allowOverwrite: true,
      cacheControlMaxAge: 60, ...(opts.ttlDays ? { ttlDays: opts.ttlDays } : {}),
    });
    return pathname;
  }
  const f = path.join(LOCAL, pathname);
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, typeof body === 'string' ? body : Buffer.from(body));
  await fs.writeFile(f + '.type', contentType || 'application/octet-stream');
  return pathname;
}

export async function getFile(pathname) {
  if (useBlob) {
    const { get } = await blob();
    const r = await get(pathname, { access: 'private' });
    if (!r || r.statusCode !== 200) return null;
    return { stream: r.stream, contentType: r.blob.contentType, size: r.blob.size };
  }
  try {
    const f = path.join(LOCAL, pathname);
    const buf = await fs.readFile(f);
    const type = await fs.readFile(f + '.type', 'utf8').catch(() => 'application/octet-stream');
    return { stream: new Blob([buf]).stream(), contentType: type, size: buf.length };
  } catch { return null; }
}

export async function listFiles(prefix) {
  if (useBlob) {
    const { list } = await blob();
    const out = []; let cursor;
    do {
      const r = await list({ prefix, cursor, limit: 1000 });
      out.push(...r.blobs.map(b => ({ pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt })));
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    return out;
  }
  const out = [];
  async function walk(dir) {
    let ents = [];
    try { ents = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else if (!e.name.endsWith('.type')) {
        const rel = path.relative(LOCAL, p).split(path.sep).join('/');
        if (rel.startsWith(prefix)) { const st = await fs.stat(p); out.push({ pathname: rel, size: st.size, uploadedAt: st.mtime }); }
      }
    }
  }
  await walk(LOCAL);
  return out;
}

export async function delFiles(pathnames) {
  if (!pathnames.length) return;
  if (useBlob) { const { del } = await blob(); await del(pathnames); return; }
  for (const p of pathnames) { await fs.rm(path.join(LOCAL, p), { force: true }); await fs.rm(path.join(LOCAL, p + '.type'), { force: true }); }
}

export async function readJSON(pathname) {
  const f = await getFile(pathname);
  if (!f) return null;
  return JSON.parse(await new Response(f.stream).text());
}

const stamp = () => String(Date.now()).padStart(15, '0') + '-' + Math.random().toString(36).slice(2, 6);

// Laatste versie van een "document" in een map (bv. orders/FIV-123/)
export async function readLatest(prefix) {
  const files = (await listFiles(prefix)).filter(f => f.pathname.endsWith('.json')).sort((a, b) => a.pathname < b.pathname ? -1 : 1);
  if (!files.length) return null;
  return readJSON(files[files.length - 1].pathname);
}
export async function writeVersion(prefix, obj) {
  await putFile(prefix + stamp() + '.json', JSON.stringify(obj), 'application/json');
}
