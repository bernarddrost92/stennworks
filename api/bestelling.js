import { CATALOG, HttpError, capacity, checkCode, getSettings, clean, handle, json, body, loadForCustomer, log, newOrderId, priceOf, publicView, randomToken, saveOrder, siteUrl } from './_lib/core.js';
import { demoMode, payMode, syncPayment } from './_lib/flow.js';

const pick = (v, obj, name) => { if (!(v in obj)) throw new HttpError(`Kies een geldige ${name}`); return v; };

// Nieuwe bestelling aanmaken (nog niet betaald)
export const POST = handle(async req => {
  const b = await body(req, 50_000);
  if (b.website) throw new HttpError('Ongeldige aanvraag'); // honeypot tegen spam
  const c = b.config || {}, k = b.customer || {};
  const config = {
    kind: pick(c.kind, CATALOG.kinds, 'soort portret'),
    size: pick(c.size, CATALOG.sizes, 'grootte'),
    color: pick(c.color, CATALOG.colors, 'kleur'),
    format: pick(c.format, CATALOG.formats, 'uitvoering'),
    moment: c.moment in CATALOG.moments ? c.moment : '',
    text: clean(c.text, 24),
    gift: !!c.gift, giftMsg: clean(c.giftMsg, 300),
    note: clean(c.note, 1000),
  };
  if (CATALOG.sizes[config.size][2] === 'alleenGroot' && config.format === 'v15') throw new HttpError('Vanaf 5 personen maken we het portret alleen in het grote formaat');
  const customer = {
    name: clean(k.name, 80), email: clean(k.email, 120).toLowerCase(), phone: clean(k.phone, 30),
    street: clean(k.street, 100), house: clean(k.house, 15), postcode: clean(k.postcode, 10).toUpperCase(), city: clean(k.city, 60), country: 'NL',
  };
  if (customer.name.length < 2) throw new HttpError('Vul je naam in');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) throw new HttpError('Vul een geldig e-mailadres in');
  if (!/^\d{4}\s?[A-Z]{2}$/.test(customer.postcode)) throw new HttpError('Vul een geldige postcode in, bijvoorbeeld 8181 AB');
  if (!customer.house) throw new HttpError('Vul je huisnummer in');
  if (!customer.street || !customer.city) throw new HttpError('Vul je straat en woonplaats in');
  if (!b.agree) throw new HttpError('Ga akkoord met de voorwaarden om te bestellen');
  const mode = payMode();
  if (mode === 'gesloten') throw new HttpError('Bestellen is nog niet geopend. Probeer het binnenkort opnieuw.', 503);
  const code = clean(b.code, 30).toUpperCase();
  const settings = await getSettings();
  const pct = await checkCode(code, customer.email, settings);
  const cap = await capacity();
  if (cap.paused) throw new HttpError('We nemen tijdelijk geen bestellingen aan. Stuur ons gerust een bericht.', 503);

  const o = {
    id: newOrderId(), token: randomToken(), createdAt: new Date().toISOString(), status: 'nieuw',
    demo: demoMode(), payMode: mode, config, customer, price: priceOf(config, pct, code, settings.prices),
    photos: [], proofs: [], notes: [], mails: [], history: [], plannedWeek: cap.firstFreeWeek,
  };
  log(o, 'Bestelling aangemaakt', 'klant');
  await saveOrder(o);
  return json({ id: o.id, token: o.token }, 201);
});

// Bestelling bekijken met de persoonlijke link
export const GET = handle(async req => {
  const u = new URL(req.url);
  const o = await loadForCustomer(u.searchParams.get('id'), u.searchParams.get('t'));
  if (o.status === 'nieuw') await syncPayment(o, siteUrl(req)).catch(e => console.error(e));
  const gr = o.status === 'verzonden' ? (await getSettings()).googleReview || null : null;
  return json({ ...publicView(o), payMode: o.payMode || payMode(), payLink: o.payment?.link || null, googleReview: gr });
});
