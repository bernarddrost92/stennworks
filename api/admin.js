import { CATALOG, HttpError, STATUS, cleanPrices, cleanSiteConfig, getSiteConfig, addWorkdays, adminToken, body, capacity, clean, getSettings, handle, isAdmin, json, listOrders, loadOrder, log, safeEqual, saveOrder, saveSettings, siteUrl } from './_lib/core.js';
import { markPaid, refund } from './_lib/flow.js';
import { SHOP, mails, send } from './_lib/mail.js';
import { delFiles, listFiles, putFile, readJSON, writeVersion } from './_lib/store.js';
import crypto from 'node:crypto';
import { getInsta, refreshInsta, validFeed } from './_lib/insta.js';
import { rebuildReviews } from './_lib/reviews.js';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const tries = new Map(); // eenvoudige rem op wachtwoord raden (per serverinstantie)

async function messages() {
  const files = (await listFiles('messages/')).sort((a, b) => (a.pathname < b.pathname ? 1 : -1)).slice(0, 50);
  return (await Promise.all(files.map(f => readJSON(f.pathname).catch(() => null)))).filter(Boolean);
}

export const POST = handle(async req => {
  const b = await body(req, 4_000_000);
  const base = siteUrl(req);

  if (b.do === 'login') {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'x';
    const t = tries.get(ip) || { n: 0, at: Date.now() };
    if (Date.now() - t.at > 15 * 60e3) { t.n = 0; t.at = Date.now(); }
    if (t.n >= 8) throw new HttpError('Te vaak geprobeerd. Wacht een kwartier.', 429);
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw || !safeEqual(String(b.password || ''), pw)) { t.n++; tries.set(ip, t); throw new HttpError('Wachtwoord klopt niet', 401); }
    return json({ token: adminToken(30) });
  }
  if (!isAdmin(req)) throw new HttpError('Log opnieuw in', 401);

  if (b.do === 'overview') {
    const orders = await listOrders();
    const cap = await capacity(orders);
    return json({
      orders: orders.map(o => ({
        id: o.id, status: o.status, createdAt: o.createdAt, name: o.customer.name, total: o.price.total,
        kind: o.config.kind, size: o.config.size, color: o.config.color, format: o.config.format,
        slotWeek: o.slotWeek || o.plannedWeek, demo: !!o.demo, photos: (o.photos || []).length, shipBy: o.shipBy || null,
        hasFeedback: o.status === 'aanpassen', paidAt: o.paidAt || null, lastProofAt: o.proofs?.at(-1)?.at || null, approvedAt: o.approvedAt || null,
        review: o.review ? { stars: o.review.stars, text: o.review.text, name: o.review.name, publish: o.review.publish, status: o.review.status, at: o.review.at } : null,
      })),
      capacity: cap, settings: await getSettings(), insta: await instaStatus(), messages: await messages(), statuses: STATUS, catalog: CATALOG,
    });
  }

  if (b.do === 'siteGet') return json({ site: await getSiteConfig() });
  if (b.do === 'siteUpload') { // één foto voor de site (de browser heeft hem al bijgesneden tot 768×1024)
    if (b.type !== 'image/jpeg') throw new HttpError('Alleen JPG');
    const buf = Buffer.from(String(b.data || ''), 'base64');
    if (buf.length < 2000 || buf.length > 3_000_000) throw new HttpError('Deze foto is leeg of te groot');
    const path = `site/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.jpg`;
    await putFile(path, buf, 'image/jpeg');
    return json({ path });
  }
  if (b.do === 'siteSave') {
    const cfg = cleanSiteConfig(b.site || {});
    cfg.savedAt = new Date().toISOString();
    await writeVersion('siteconfig/', cfg);
    return json({ site: cfg });
  }
  if (b.do === 'insta') { // Behold-feed koppelen (of loskoppelen) en meteen ophalen
    const s = await getSettings(), feed = clean(b.feed, 200);
    if (feed && !validFeed(feed)) throw new HttpError('Plak de feed-link van Behold, die begint met https://feeds.behold.so/');
    s.instaFeed = feed; await saveSettings(s);
    if (!feed) return json({ insta: null });
    try { await refreshInsta(feed); } catch (x) { throw new HttpError(x.message); }
    return json({ insta: await instaStatus() });
  }
  if (b.do === 'review') { // review goedkeuren of verbergen
    const o = await loadOrder(b.id);
    if (!o?.review) throw new HttpError('Review niet gevonden', 404);
    if (!['goedgekeurd', 'verborgen'].includes(b.status)) throw new HttpError('Onbekende keuze');
    o.review.status = b.status; log(o, `Review ${b.status}`, 'beheer'); await saveOrder(o);
    return json({ shown: await rebuildReviews(await listOrders()) });
  }
  if (b.do === 'googleReview') {
    const s = await getSettings(), url = clean(b.url, 300);
    if (url && !/^https:\/\/(g\.page|maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+|search\.google\.com)\//.test(url)) throw new HttpError('Plak de review-link van je Google Bedrijfsprofiel (begint met https://g.page/ of https://www.google.com/)');
    s.googleReview = url; await saveSettings(s);
    return json({ settings: s });
  }
  if (b.do === 'prices') {
    const s = await getSettings();
    s.prices = cleanPrices(b.prices || {});
    await saveSettings(s);
    return json({ settings: s });
  }
  if (b.do === 'settings') {
    const s = await getSettings();
    const per = Math.round(+b.perWeek);
    if (!(per >= 1 && per <= 100)) throw new HttpError('Kies een aantal tussen 1 en 100');
    s.perWeek = per; s.paused = !!b.paused;
    if (b.discount) {
      const code = clean(b.discount.code, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''), pct = Math.round(+b.discount.percent);
      if (b.discount.active && (!code || !(pct >= 1 && pct <= 50))) throw new HttpError('Kies een code en een korting tussen 1 en 50%');
      s.discount = { active: !!b.discount.active, code: code || s.discount.code, percent: pct || s.discount.percent, firstOnly: !!b.discount.firstOnly };
    }
    await saveSettings(s);
    return json({ settings: s, capacity: await capacity() });
  }

  const o = await loadOrder(b.id);
  if (!o) throw new HttpError('Bestelling niet gevonden', 404);
  const by = 'beheer';

  switch (b.do) {
    case 'get': return json({ order: o, link: `${base}/bestelling?id=${o.id}&t=${o.token}` });

    case 'proof': { // proef uploaden en klant mailen
      if (!['betaald', 'aanpassen', 'proef'].includes(o.status)) throw new HttpError('Een proef kan pas na betaling en vóór akkoord');
      const ext = TYPES[b.type]; if (!ext) throw new HttpError('Upload de proef als JPG, PNG of WEBP');
      const buf = Buffer.from(String(b.data || ''), 'base64');
      if (buf.length < 1000 || buf.length > 3_000_000) throw new HttpError('Dit bestand is leeg of te groot');
      const path = await putFile(`proofs/${o.id}/${Date.now()}.${ext}`, buf, b.type, { ttlDays: 365 });
      (o.proofs ||= []).push({ path, at: new Date().toISOString(), note: clean(b.note, 1000) });
      o.status = 'proef';
      log(o, `Proef ${o.proofs.length} verstuurd`, by);
      await send(o, mails.proof(o, base));
      break;
    }
    case 'status': {
      const to = b.status;
      if (!STATUS[to]) throw new HttpError('Onbekende status');
      if (to === 'betaald' && o.status === 'nieuw') { o.payment = { ...(o.payment || {}), status: 'paid', method: clean(b.method, 40) || 'handmatig' }; await markPaid(o, base, 'Handmatig op betaald gezet'); return json({ order: o }); }
      if (to === 'goedgekeurd' && !o.shipBy) { o.approvedAt = new Date().toISOString(); o.shipBy = addWorkdays(o.approvedAt, 7); }
      if (to === 'verzonden') { o.tracking = clean(b.tracking, 300); o.shippedAt = new Date().toISOString(); }
      const from = o.status; o.status = to;
      log(o, `Status: ${STATUS[from]} → ${STATUS[to]}${b.note ? ' · ' + clean(b.note, 200) : ''}`, by);
      if (to === 'verzonden' && b.mail !== false) await send(o, mails.shipped(o, base));
      break;
    }
    case 'note': {
      const text = clean(b.text, 2000); if (!text) throw new HttpError('Lege notitie');
      (o.notes ||= []).push({ at: new Date().toISOString(), text });
      break;
    }
    case 'deletePhotos': {
      await delFiles((o.photos || []).map(p => p.path));
      log(o, `${(o.photos || []).length} foto('s) verwijderd`, by);
      o.photos = []; o.photosDeleted = true;
      break;
    }
    case 'plan': {
      if (!/^\d{4}-W\d{2}$/.test(b.week || '')) throw new HttpError('Ongeldige week');
      o.slotWeek = b.week; log(o, 'Ingepland in ' + b.week, by);
      break;
    }
    case 'refund': {
      if (!o.paidAt) throw new HttpError('Deze bestelling is niet betaald');
      if (o.refund?.status === 'ok') throw new HttpError('Hier is al terugbetaald');
      const cents = b.amount ? Math.round(+String(b.amount).replace(',', '.') * 100) : o.price.total;
      if (!(cents > 0 && cents <= o.price.total)) throw new HttpError('Ongeldig bedrag');
      const r = await refund(o, cents, clean(b.reason, 140) || `Terugbetaling ${o.id}`);
      log(o, `Terugbetaling ${(cents / 100).toFixed(2)}: ${r.status === 'ok' ? 'gelukt' : 'handmatig doen (' + (r.note || '') + ')'}`, by);
      if (r.status !== 'ok') { await saveOrder(o); throw new HttpError('Automatisch terugbetalen lukte niet: doe het in Mollie. ' + (r.note || '')); }
      break;
    }
    case 'payLink': { // betaalverzoek (Tikkie) koppelen en de klant mailen
      if (o.status !== 'nieuw') throw new HttpError('Deze bestelling is al betaald of afgerond');
      const url = clean(b.url, 500);
      if (!/^https:\/\/\S+$/.test(url)) throw new HttpError('Plak de volledige link van het betaalverzoek (begint met https://)');
      o.payment = { ...(o.payment || {}), method: 'betaalverzoek', link: url, status: 'open', createdAt: new Date().toISOString() };
      log(o, 'Betaalverzoek verstuurd', by);
      await send(o, mails.payRequest(o, base));
      break;
    }
    case 'markRefunded': { // handmatig terugbetaald in Mollie of per bank
      o.refund = { at: new Date().toISOString(), amount: o.price.total, status: 'ok', note: 'handmatig' };
      log(o, 'Gemarkeerd als terugbetaald (handmatig)', by);
      break;
    }
    case 'resend': {
      const m = (o.mails || [])[+b.index];
      if (!m) throw new HttpError('Mail niet gevonden');
      const kinds = { 'We hebben je bestelling': mails.orderReceived, 'Betaalverzoek voor': mails.payRequest, 'Bedankt voor': mails.paidCustomer, 'Je digitale proef': mails.proof, 'Je portret is onderweg': mails.shipped, 'Akkoord ontvangen': mails.approvedCustomer, 'Je bestelling': mails.cancelled, 'Je proef wacht': mails.remindProof, 'We hebben je foto': mails.remindPhoto };
      const key = Object.keys(kinds).find(k => m.subject.startsWith(k));
      if (!key || m.to !== o.customer.email) throw new HttpError('Deze mail kan niet opnieuw worden verstuurd');
      const r = await send(o, kinds[key](o, base, o.refund?.status === 'ok'));
      log(o, `Mail opnieuw verstuurd: ${m.subject} (${r.sent ? 'gelukt' : r.error})`, by);
      break;
    }
    case 'delete': { // alleen testbestellingen en nooit betaalde bestellingen
      if (!o.demo && o.status !== 'nieuw') throw new HttpError('Alleen testbestellingen en onbetaalde bestellingen kun je verwijderen');
      const files = [...await listFiles(`orders/${o.id}/`), ...await listFiles(`photos/${o.id}/`), ...await listFiles(`proofs/${o.id}/`)];
      await delFiles(files.map(f => f.pathname));
      return json({ deleted: true });
    }
    default: throw new HttpError('Onbekende actie');
  }
  await saveOrder(o);
  return json({ order: o });
});

// Zelftest van de opslag (alleen beheer): schrijven, lezen, opsommen en weer verwijderen.
export const GET = handle(async req => {
  if (!isAdmin(req)) throw new HttpError('Log opnieuw in', 401);
  if (new URL(req.url).searchParams.get('do') === 'export') return exportCsv();
  if (new URL(req.url).searchParams.get('do') === 'testmail') {
    const r = await send(null, { to: SHOP(), subject: 'Testmail van fotoinvorm.nl', html: '<p>Als je dit leest, kan de website mail versturen. 🎉</p>' });
    return json({ sent: r.sent, error: r.error || null, to: SHOP() });
  }
  const p = `selftest/${Date.now()}.json`, t0 = Date.now();
  await putFile(p, JSON.stringify({ ok: true }), 'application/json');
  const back = await readJSON(p);
  const listed = (await listFiles('selftest/')).some(f => f.pathname === p);
  await delFiles([p]);
  return json({ write: true, read: back?.ok === true, list: listed, ms: Date.now() - t0, mail: !!process.env.SMTP_HOST, mollie: !!process.env.MOLLIE_API_KEY });
});

// Export voor de boekhouding: alle betaalde bestellingen (ook geannuleerde, met terugbetaling)
async function exportCsv() {
  const rows = (await listOrders()).filter(o => o.paidAt && !o.demo).sort((a, b) => (a.paidAt < b.paidAt ? -1 : 1));
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const money = c => (c / 100).toFixed(2).replace('.', ',');
  const head = ['Bestelnummer', 'Betaald op', 'Status', 'Klant', 'E-mail', 'Postcode', 'Portret', 'Product', 'Verzending', 'Cadeau', 'Korting', 'Kortingscode', 'Totaal incl. btw', 'Btw 21% (in totaal)', 'Terugbetaald', 'Betaalmethode', 'Mollie-id'];
  const lines = rows.map(o => {
    const refunded = o.refund?.status === 'ok' ? o.refund.amount : 0;
    const net = o.price.total - refunded;
    return [o.id, o.paidAt.slice(0, 10), o.status, o.customer.name, o.customer.email, o.customer.postcode, CATALOG.kinds[o.config.kind] + ', ' + CATALOG.sizes[o.config.size][0],
      money(o.price.size + o.price.format), money(o.price.ship), money(o.price.gift), money(o.price.discount || 0), o.price.code || '', money(o.price.total), money(Math.round(net - net / 1.21)), money(refunded), o.payment?.method || '', o.payment?.id || ''].map(q).join(';');
  });
  const csv = '\ufeff' + [head.map(q).join(';'), ...lines].join('\r\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="fotoinvorm-bestellingen-${new Date().toISOString().slice(0, 10)}.csv"`, 'cache-control': 'no-store' } });
}

async function instaStatus() {
  const d = await getInsta();
  return d ? { posts: d.posts.length, updatedAt: d.updatedAt, username: d.username } : null;
}
