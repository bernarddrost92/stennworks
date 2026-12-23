// Instagram-strook: de nieuwste posts van @fotoinvorm, via een Behold JSON-feed.
// Onze eigen server haalt de feed op (dagelijks, of meteen na opslaan in het beheer)
// en bewaart de foto's zelf. Bezoekers laden dus niets van Instagram of Meta: geen tracking, geen cookies.
import { delFiles, listFiles, putFile, readLatest, writeVersion } from './store.js';

const FEED = /^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]{8,64}$/;
const MAX = 6;
export const validFeed = u => FEED.test(String(u || '').trim());

export async function getInsta() { return (await readLatest('insta/feed/')) || null; }

// Wat de winkel nodig heeft: alleen de foto's met link, zonder ruwe Instagram-gegevens.
export function publicInsta(doc) {
  if (!doc?.posts?.length) return null;
  return { username: doc.username, posts: doc.posts.map(p => ({ img: p.path, href: p.href, alt: p.alt })) };
}

const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };

export async function refreshInsta(feedUrl) {
  if (!validFeed(feedUrl)) return { ok: false, posts: 0 };
  const r = await fetch(feedUrl.trim(), { signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`De Instagram-feed gaf een fout (${r.status})`);
  const feed = await r.json();
  const have = new Set((await listFiles('insta/img/')).map(f => f.pathname));
  const posts = [];
  for (const p of (feed.posts || [])) {
    if (posts.length >= MAX) break;
    const id = String(p.id || '').replace(/\D/g, '').slice(0, 30);
    const src = p.sizes?.medium?.mediaUrl || p.sizes?.small?.mediaUrl || p.thumbnailUrl || (p.mediaType !== 'VIDEO' ? p.mediaUrl : '');
    const href = /^https:\/\/(www\.)?instagram\.com\//.test(p.permalink || '') ? p.permalink : `https://www.instagram.com/${encodeURIComponent(feed.username || 'fotoinvorm')}/`;
    if (!id || !/^https:\/\//.test(src || '')) continue;
    let path = [...have].find(x => x.startsWith(`insta/img/${id}.`));
    if (!path) {
      const img = await fetch(src, { signal: AbortSignal.timeout(10_000) });
      const type = (img.headers.get('content-type') || '').split(';')[0];
      const ext = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }[type];
      if (!img.ok || !ext) continue;
      const buf = Buffer.from(await img.arrayBuffer());
      if (buf.length > 3_000_000) continue;
      path = `insta/img/${id}.${ext}`;
      await putFile(path, buf, type);
    }
    posts.push({ path, href, alt: clip(p.prunedCaption || p.caption, 120) || 'Instagram-post van Foto in Vorm' });
  }
  const doc = { username: clip(feed.username, 40) || 'fotoinvorm', posts, updatedAt: new Date().toISOString() };
  await writeVersion('insta/feed/', doc);
  // Opruimen: foto's die niet meer in de feed staan en oude versies van het feed-document
  const keep = new Set(posts.map(p => p.path));
  await delFiles([...have].filter(p => !keep.has(p)));
  const versions = (await listFiles('insta/feed/')).map(f => f.pathname).sort();
  await delFiles(versions.slice(0, -3));
  return { ok: true, posts: posts.length };
}
