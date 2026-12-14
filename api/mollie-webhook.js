import { handle, loadOrder, siteUrl } from './_lib/core.js';
import { getPayment, syncPayment } from './_lib/flow.js';

// Mollie meldt alleen een betaal-id; we halen zelf de echte status op (zo kan niemand een betaling vervalsen).
export const POST = handle(async req => {
  const form = new URLSearchParams(await req.text());
  const id = form.get('id');
  if (!id || !/^tr_\w+$/.test(id)) return new Response('ok');
  let p;
  try { p = await getPayment(id); } catch { return new Response('ok'); } // onbekend id: niets doen
  const o = await loadOrder(p.metadata?.orderId);
  if (o && o.payment?.id === id) await syncPayment(o, siteUrl(req));
  return new Response('ok');
});
