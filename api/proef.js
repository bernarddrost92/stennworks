import { HttpError, addWorkdays, body, clean, handle, json, loadForCustomer, log, publicView, saveOrder, siteUrl } from './_lib/core.js';
import { mails, send } from './_lib/mail.js';

// Klant reageert op de digitale proef: akkoord of aanpassen
export const POST = handle(async req => {
  const b = await body(req, 20_000);
  const o = await loadForCustomer(b.id, b.t);
  if (o.status !== 'proef') throw new HttpError('Er staat op dit moment geen proef voor je klaar.');
  const base = siteUrl(req);
  if (b.action === 'akkoord') {
    o.status = 'goedgekeurd';
    o.approvedAt = new Date().toISOString();
    o.shipBy = addWorkdays(o.approvedAt, 7);
    log(o, 'Proef goedgekeurd', 'klant');
    await send(o, mails.approvedShop(o, base));
    await send(o, mails.approvedCustomer(o, base));
  } else if (b.action === 'aanpassen') {
    const msg = clean(b.message, 2000);
    if (msg.length < 3) throw new HttpError('Laat ons weten wat je anders wilt');
    o.status = 'aanpassen';
    o.feedback = { at: new Date().toISOString(), message: msg };
    (o.feedbackHistory ||= []).push(o.feedback);
    log(o, 'Aanpassing gevraagd: ' + msg.slice(0, 120), 'klant');
    await send(o, mails.feedbackShop(o, base, msg));
  } else throw new HttpError('Onbekende keuze');
  await saveOrder(o);
  return json(publicView(o));
});
