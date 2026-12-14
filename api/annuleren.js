import { HttpError, body, handle, json, loadForCustomer, log, publicView, saveOrder, siteUrl } from './_lib/core.js';
import { refund } from './_lib/flow.js';
import { mails, send } from './_lib/mail.js';

// Klant annuleert zelf, kosteloos zolang er nog geen proef is verstuurd.
export const POST = handle(async req => {
  const b = await body(req, 5_000);
  const o = await loadForCustomer(b.id, b.t);
  if (!['nieuw', 'betaald'].includes(o.status) || (o.proofs || []).length) throw new HttpError('Deze bestelling kan niet meer online worden geannuleerd. Mail ons gerust, dan kijken we samen wat er kan.');
  const base = siteUrl(req);
  const r = await refund(o, o.price.total, `Annulering ${o.id}`);
  o.status = 'geannuleerd';
  o.cancelledAt = new Date().toISOString();
  log(o, `Geannuleerd door klant${o.paidAt ? ` · terugbetaling: ${r.status}` : ''}`, 'klant');
  await send(o, mails.cancelled(o, base, r.status === 'ok'));
  await send(o, mails.cancelledShop(o, base));
  await saveOrder(o);
  return json(publicView(o));
});
