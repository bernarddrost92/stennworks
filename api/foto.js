import { HttpError, body, handle, json, loadForCustomer, log, saveOrder } from './_lib/core.js';
import { putFile } from './_lib/store.js';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const OPEN = new Set(['nieuw', 'betaald', 'aanpassen', 'proef']);

// Klant stuurt een foto (de browser verkleint hem eerst tot max. 2400 px)
export const POST = handle(async req => {
  const b = await body(req, 4_000_000);
  const o = await loadForCustomer(b.id, b.t);
  if (!OPEN.has(o.status)) throw new HttpError('Voor deze bestelling kun je geen foto meer sturen. Mail ons gerust.');
  if ((o.photos || []).length >= 6) throw new HttpError('Je kunt maximaal 6 foto’s sturen. Mail ons als je er meer hebt.');
  const ext = TYPES[b.type];
  if (!ext) throw new HttpError('Stuur een foto als JPG, PNG of WEBP');
  const buf = Buffer.from(String(b.data || ''), 'base64');
  if (buf.length < 2000) throw new HttpError('Deze foto lijkt leeg of beschadigd');
  if (buf.length > 3_000_000) throw new HttpError('Deze foto is te groot', 413);
  const n = (o.photos || []).length + 1;
  const path = await putFile(`photos/${o.id}/${Date.now()}-${n}.${ext}`, buf, b.type, { ttlDays: 180 });
  (o.photos ||= []).push({ path, name: String(b.name || `foto-${n}`).slice(0, 80), at: new Date().toISOString(), size: buf.length });
  log(o, `Foto ontvangen (${Math.round(buf.length / 1024)} kB)`, 'klant');
  await saveOrder(o);
  return json({ ok: true, photos: o.photos.length });
});
