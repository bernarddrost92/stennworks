import { HttpError, body, clean, handle, json } from './_lib/core.js';
import { mails, send } from './_lib/mail.js';
import { writeVersion } from './_lib/store.js';

export const POST = handle(async req => {
  const b = await body(req, 20_000);
  if (b.website) return json({ ok: true });
  const m = { name: clean(b.name, 80), email: clean(b.email, 120), message: clean(b.message, 3000), at: new Date().toISOString() };
  if (m.name.length < 2) throw new HttpError('Vul je naam in');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email)) throw new HttpError('Vul een geldig e-mailadres in');
  if (m.message.length < 5) throw new HttpError('Schrijf een kort bericht');
  const r = await send(null, mails.contact(m));
  m.mailed = r.sent;
  await writeVersion('messages/', m);
  return json({ ok: true });
});
