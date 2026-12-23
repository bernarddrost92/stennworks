import { HttpError, handle, isAdmin, loadForCustomer, loadOrder } from './_lib/core.js';
import { getFile } from './_lib/store.js';

// Toont een privé foto of proef, alleen aan de klant zelf (met persoonlijke link) of aan het beheer.
export const GET = handle(async req => {
  const u = new URL(req.url), id = u.searchParams.get('id'), p = u.searchParams.get('p') || '';
  // Foto's die het beheer op de site zet, zijn openbaar (vaste, unieke namen → lang cachen)
  if (/^site\/[\w-]+\.jpg$/.test(p)) {
    const f = await getFile(p);
    if (!f) throw new HttpError('Niet gevonden', 404);
    return new Response(f.stream, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  }
  if (/^insta\/img\/\d{1,30}\.(webp|jpg|png)$/.test(p)) { // Instagram-foto's (door onze server opgehaald)
    const f = await getFile(p);
    if (!f) throw new HttpError('Niet gevonden', 404);
    return new Response(f.stream, { headers: { 'content-type': f.contentType, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  }
  const o = isAdmin(req) ? await loadOrder(id) : await loadForCustomer(id, u.searchParams.get('t'));
  if (!o) throw new HttpError('Niet gevonden', 404);
  const known = [...(o.photos || []), ...(o.proofs || [])].some(f => f.path === p);
  if (!known) throw new HttpError('Niet gevonden', 404);
  const f = await getFile(p);
  if (!f) throw new HttpError('Dit bestand is niet meer beschikbaar', 404);
  return new Response(f.stream, { headers: { 'content-type': f.contentType, 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' } });
});
