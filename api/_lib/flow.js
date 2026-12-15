// Betalen (Mollie) en wat er gebeurt zodra een bestelling betaald is.
import { capacity, log, saveOrder, eur } from './core.js';
import { mails, send } from './mail.js';

const MOLLIE = process.env.MOLLIE_API_BASE || 'https://api.mollie.com/v2'; // alleen voor tests aan te passen
export const mollieReady = () => !!process.env.MOLLIE_API_KEY;
export const demoMode = () => process.env.DEMO_MODE === '1' && !mollieReady() && process.env.PAYMENT_MODE !== 'betaalverzoek';
// Hoe er betaald wordt: 'mollie' (iDEAL e.d.), 'betaalverzoek' (Tikkie handmatig), 'demo' (test) of 'gesloten'
export const payMode = () => mollieReady() ? 'mollie' : process.env.PAYMENT_MODE === 'betaalverzoek' ? 'betaalverzoek' : demoMode() ? 'demo' : 'gesloten';

async function mollie(path, init = {}) {
  const r = await fetch(MOLLIE + path, {
    ...init,
    headers: { authorization: `Bearer ${process.env.MOLLIE_API_KEY}`, 'content-type': 'application/json', ...(init.headers || {}) },
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mollie ${r.status}: ${data.detail || data.title || 'onbekende fout'}`);
  return data;
}

export async function createPayment(o, base) {
  const isLocal = /localhost|127\.0\.0\.1/.test(base);
  const p = await mollie('/payments', {
    method: 'POST',
    body: JSON.stringify({
      amount: { currency: 'EUR', value: (o.price.total / 100).toFixed(2) },
      description: `Foto in Vorm ${o.id}`,
      redirectUrl: `${base}/bestelling?id=${o.id}&t=${o.token}&betaald=1`,
      ...(isLocal ? {} : { webhookUrl: `${base}/api/mollie-webhook` }),
      locale: 'nl_NL',
      metadata: { orderId: o.id },
    }),
  });
  return { id: p.id, status: p.status, checkoutUrl: p._links?.checkout?.href };
}
export const getPayment = id => mollie(`/payments/${encodeURIComponent(id)}`);

// Werkt de bestelling bij op basis van de echte status bij Mollie. Geeft true als er iets veranderde.
export async function syncPayment(o, base) {
  if (!o.payment?.id || o.payment.id.startsWith('demo') || !mollieReady()) return false;
  const p = await getPayment(o.payment.id);
  if (p.metadata?.orderId !== o.id) return false;
  if (p.status === o.payment.status && o.status !== 'nieuw') return false;
  o.payment.status = p.status; o.payment.method = p.method || o.payment.method;
  if (p.status === 'paid' && o.status === 'nieuw') { await markPaid(o, base, `Betaald via Mollie (${p.method || 'onbekend'})`); return true; }
  if (['failed', 'canceled', 'expired'].includes(p.status) && o.status === 'nieuw') { log(o, `Betaling ${p.status}`); await saveOrder(o); return true; }
  return false;
}

export async function markPaid(o, base, note) {
  if (o.status !== 'nieuw') return o;
  const cap = await capacity();
  o.status = 'betaald';
  o.paidAt = new Date().toISOString();
  o.slotWeek = cap.firstFreeWeek;
  log(o, `${note} · ${eur(o.price.total)} · ingepland ${cap.firstFreeLabel}`);
  await send(o, mails.paidCustomer(o, base));
  await send(o, mails.paidShop(o, base));
  await saveOrder(o);
  return o;
}

// Terugbetalen via Mollie. Geeft { status: 'ok' | 'handmatig', ... } terug.
export async function refund(o, amountCents, reason) {
  const amount = Math.min(amountCents ?? o.price.total, o.price.total);
  if (!o.paidAt) return { status: 'geen', amount: 0 };
  if (o.demo || !mollieReady() || !o.payment?.id?.startsWith('tr_')) {
    o.refund = { at: new Date().toISOString(), amount, status: o.demo ? 'ok' : 'handmatig', note: o.demo ? 'testbestelling' : 'Mollie niet gekoppeld' };
    return o.refund;
  }
  try {
    const r = await mollie(`/payments/${o.payment.id}/refunds`, { method: 'POST', body: JSON.stringify({ amount: { currency: 'EUR', value: (amount / 100).toFixed(2) }, description: reason?.slice(0, 140) || `Terugbetaling ${o.id}` }) });
    o.refund = { at: new Date().toISOString(), amount, status: 'ok', id: r.id };
  } catch (e) {
    o.refund = { at: new Date().toISOString(), amount, status: 'handmatig', note: String(e.message).slice(0, 200) };
  }
  return o.refund;
}
