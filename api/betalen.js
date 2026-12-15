import { HttpError, body, handle, json, loadForCustomer, log, saveOrder, siteUrl } from './_lib/core.js';
import { createPayment, demoMode, markPaid, mollieReady, payMode, syncPayment } from './_lib/flow.js';
import { mails, send } from './_lib/mail.js';

export const POST = handle(async req => {
  const b = await body(req, 10_000);
  const o = await loadForCustomer(b.id, b.t);
  const base = siteUrl(req), page = `${base}/bestelling?id=${o.id}&t=${o.token}`;
  if (o.status !== 'nieuw') return json({ url: page });
  if (mollieReady()) {
    await syncPayment(o, base).catch(() => {});
    if (o.status !== 'nieuw') return json({ url: page });
    const p = await createPayment(o, base);
    o.payment = { id: p.id, status: p.status, createdAt: new Date().toISOString() };
    log(o, `Betaling gestart (${p.id})`, 'klant');
    await saveOrder(o);
    return json({ url: p.checkoutUrl });
  }
  if (payMode() === 'betaalverzoek') {
    if (!o.requestNotified) {
      o.requestNotified = new Date().toISOString();
      log(o, 'Bestelling geplaatst, wacht op betaalverzoek', 'klant');
      await send(o, mails.orderReceived(o, base));
      await send(o, mails.newOrderShop(o, base));
      await saveOrder(o);
    }
    return json({ url: page + '&geplaatst=1' });
  }
  if (demoMode()) {
    o.payment = { id: 'demo-' + Date.now(), status: 'paid', method: 'test' };
    await markPaid(o, base, 'Testbetaling (demomodus, er is niet echt betaald)');
    return json({ url: page + '&betaald=1' });
  }
  throw new HttpError('Betalen is nog niet beschikbaar', 503);
});
