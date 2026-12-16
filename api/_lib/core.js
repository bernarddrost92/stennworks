import crypto from 'node:crypto';
import { listFiles, readJSON, readLatest, writeVersion } from './store.js';

// ---------- assortiment en prijzen (bron van waarheid: de server) ----------
export const CATALOG = {
  kinds: { portret: 'Lijnportret op maat', gezin: 'Gezinsportret', stel: 'Portret van jullie tweeën', dier: 'Huisdierportret', zwanger: 'Zwangerschapsportret', eigen: 'Portret naar wens' },
  // prijs = 'klein' (voetje 15 cm); groot (22 cm) is € 5 meer. 7–8 personen bestaat alleen groot.
  sizes: { s: ['1–4 personen', 3995], l: ['5–6 personen', 4995], xl: ['7–8 personen', 5995, 'alleenGroot'] },
  moments: { geboorte: 'Geboorte', trouwdag: 'Trouwdag', huis: 'Nieuw huis', ouders: 'Moeder- of Vaderdag', opaoma: 'Voor opa en oma', herinnering: 'In herinnering' },
  colors: { eiken: 'Eiken', teak: 'Teak', kersen: 'Kersen', walnoot: 'Walnoot', zwart: 'Zwart', wit: 'Wit' },
  formats: { v15: ['Klein, op een voetje (ca. 15 cm)', 0], v22: ['Groot, op een voetje (ca. 22 cm)', 500] },
  gift: 395, ship: 495, freeFrom: 6000,
};

// Korting (percentage) gaat over het portret en de cadeauverpakking, niet over de verzending.
export function priceOf(c, discountPct = 0, code = '') {
  const size = CATALOG.sizes[c.size][1], format = CATALOG.formats[c.format][1], gift = c.gift ? CATALOG.gift : 0;
  const goods = size + format + gift, discount = Math.round(goods * discountPct / 100);
  const sub = goods - discount, ship = sub >= CATALOG.freeFrom ? 0 : CATALOG.ship;
  return { size, format, gift, discount, code: discount ? code : '', ship, total: sub + ship };
}
export const eur = cents => '€ ' + (cents / 100).toFixed(2).replace('.', ',');

export function describe(o) {
  const c = o.config;
  return `${CATALOG.kinds[c.kind]}, ${CATALOG.sizes[c.size][0]}, ${CATALOG.colors[c.color]}, ${CATALOG.formats[c.format][0]}`;
}

export const STATUS = {
  nieuw: 'Wacht op betaling',
  betaald: 'Betaald, we maken je ontwerp',
  proef: 'Je digitale proef staat klaar',
  aanpassen: 'We passen je ontwerp aan',
  goedgekeurd: 'Goedgekeurd, we printen je portret',
  geprint: 'Geprint, wordt ingepakt',
  verzonden: 'Verzonden',
  geannuleerd: 'Geannuleerd',
};

// ---------- tijd en weken (Nederlandse tijd) ----------
function nlDate(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map(x => [x.type, x.value]));
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
}
export function weekKey(d = new Date(), plusWeeks = 0) {
  const t = nlDate(d); t.setUTCDate(t.getUTCDate() + plusWeeks * 7);
  const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3);
  const y = t.getUTCFullYear(), first = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((t - first) / 864e5 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
export const weekLabel = k => 'week ' + +k.split('-W')[1];
export function addWorkdays(date, n) {
  const d = new Date(date);
  while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); const wd = d.getUTCDay(); if (wd !== 0 && wd !== 6) n--; }
  return d.toISOString();
}

// ---------- http ----------
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const fail = (msg, status = 400) => json({ error: msg }, status);

export async function body(req, maxBytes = 4_000_000) {
  const len = +req.headers.get('content-length') || 0;
  if (len > maxBytes) throw new HttpError('Bestand te groot', 413);
  const text = await req.text();
  if (text.length > maxBytes * 1.4) throw new HttpError('Bestand te groot', 413);
  try { return JSON.parse(text || '{}'); } catch { throw new HttpError('Ongeldige aanvraag'); }
}
export class HttpError extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
export const handle = fn => async req => {
  try { return await fn(req); }
  catch (e) {
    if (e instanceof HttpError) return fail(e.message, e.status);
    console.error(e);
    return fail('Er ging iets mis. Probeer het zo nog eens.', 500);
  }
};
export const siteUrl = req => (process.env.SITE_URL || new URL(req.url).origin).replace(/\/$/, '');
export const clean = (s, max = 200) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

// ---------- geheimen ----------
const secret = () => process.env.LINK_SECRET || process.env.ADMIN_PASSWORD || 'lokaal-testgeheim';
export const randomToken = (n = 18) => crypto.randomBytes(n).toString('base64url');
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export function adminToken(days = 30) {
  const exp = Date.now() + days * 864e5;
  const sig = crypto.createHmac('sha256', secret()).update('admin:' + exp).digest('base64url');
  return `${exp}.${sig}`;
}
export function isAdmin(req) {
  const h = req.headers.get('authorization') || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : new URL(req.url).searchParams.get('a') || '';
  const [exp, sig] = tok.split('.');
  if (!exp || !sig || +exp < Date.now()) return false;
  const good = crypto.createHmac('sha256', secret()).update('admin:' + exp).digest('base64url');
  return safeEqual(sig, good);
}

// ---------- bestellingen ----------
export const validId = id => /^FIV-[0-9A-Z]{4,12}$/.test(id || '');
export function newOrderId() {
  const d = new Date(), yymm = String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, '0');
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = ''; for (const b of crypto.randomBytes(4)) r += abc[b % abc.length];
  return `FIV-${yymm}${r}`;
}
export async function loadOrder(id) { return validId(id) ? readLatest(`orders/${id}/`) : null; }
export async function saveOrder(o) { o.updatedAt = new Date().toISOString(); await writeVersion(`orders/${o.id}/`, o); return o; }
export async function listOrders() {
  const files = (await listFiles('orders/')).filter(f => f.pathname.endsWith('.json'));
  const latest = {};
  for (const f of files) { const id = f.pathname.split('/')[1]; if (!latest[id] || latest[id] < f.pathname) latest[id] = f.pathname; }
  const all = await Promise.all(Object.values(latest).map(p => readJSON(p).catch(() => null)));
  return all.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
export async function loadForCustomer(id, t) {
  const o = await loadOrder(id);
  if (!o || !t || !safeEqual(o.token, t)) throw new HttpError('Bestelling niet gevonden', 404);
  return o;
}
export function log(o, text, by = 'systeem') { (o.history ||= []).push({ at: new Date().toISOString(), text, by }); }

// Wat de klant mag zien
export function publicView(o) {
  return {
    id: o.id, status: o.status, statusLabel: STATUS[o.status], createdAt: o.createdAt, paidAt: o.paidAt,
    slotWeek: o.slotWeek ? weekLabel(o.slotWeek) : null, demo: !!o.demo,
    product: describe(o), config: o.config, price: o.price,
    name: o.customer.name, email: o.customer.email,
    photos: (o.photos || []).map(p => ({ path: p.path, name: p.name })),
    proofs: (o.proofs || []).map(p => ({ path: p.path, at: p.at, note: p.note || '' })),
    feedback: o.feedback || null, approvedAt: o.approvedAt || null, shipBy: o.shipBy || null,
    tracking: o.tracking || null, shippedAt: o.shippedAt || null,
    paymentStatus: o.payment?.status || null,
    cancelledAt: o.cancelledAt || null, refund: o.refund ? { status: o.refund.status, amount: o.refund.amount } : null,
    canCancel: ['nieuw', 'betaald'].includes(o.status) && !(o.proofs || []).length,
  };
}

// ---------- instellingen en capaciteit ----------
export const DEFAULT_DISCOUNT = { active: true, code: 'WELKOM10', percent: 10, firstOnly: true };
export async function getSettings() {
  const s = { perWeek: 10, paused: false, ...(await readLatest('settings/') || {}) };
  s.discount = { ...DEFAULT_DISCOUNT, ...(s.discount || {}) };
  return s;
}
// Controleert een kortingscode. Geeft het percentage terug of gooit een nette foutmelding.
export async function checkCode(code, email, settings) {
  code = String(code || '').trim().toUpperCase();
  if (!code) return 0;
  const d = (settings || await getSettings()).discount;
  if (!d.active || code !== d.code.toUpperCase()) throw new HttpError('Deze kortingscode is niet (meer) geldig');
  if (d.firstOnly && email) {
    const used = (await listOrders()).some(o => !o.demo && o.paidAt && o.customer?.email === email.toLowerCase());
    if (used) throw new HttpError('Deze kortingscode geldt alleen voor je eerste bestelling');
  }
  return d.percent;
}
export async function saveSettings(s) { await writeVersion('settings/', s); }

const COUNTS = new Set(['betaald', 'proef', 'aanpassen', 'goedgekeurd', 'geprint', 'verzonden']);
export async function capacity(orders) {
  orders ||= await listOrders();
  const s = await getSettings(), week = weekKey();
  const per = {};
  for (const o of orders) if (COUNTS.has(o.status) && o.slotWeek) per[o.slotWeek] = (per[o.slotWeek] || 0) + 1;
  const used = per[week] || 0;
  let first = week;
  for (let i = 0; i < 26; i++) { const k = weekKey(new Date(), i); if ((per[k] || 0) < s.perWeek) { first = k; break; } }
  return { perWeek: s.perWeek, paused: s.paused, week, weekLabel: weekLabel(week), used: Math.min(used, s.perWeek), free: Math.max(0, s.perWeek - used), firstFreeWeek: first, firstFreeLabel: weekLabel(first), perWeekCounts: per };
}

// ---------- foto's op de site (ingesteld via het beheer) ----------
const SITE_NAME = /^(site\/[\w-]+\.jpg|[a-z0-9-]+)$/;
export async function getSiteConfig() { return (await readLatest('siteconfig/')) || null; }
export function cleanSiteConfig(c) {
  const out = { colors: {}, examples: null };
  for (const id of Object.keys(CATALOG.colors)) {
    const v = c?.colors?.[id];
    if (v === null || v === undefined || v === '') continue;
    if (!SITE_NAME.test(v)) throw new HttpError('Ongeldige foto bij ' + id);
    out.colors[id] = v;
  }
  if (Array.isArray(c?.examples)) {
    if (c.examples.length > 4) throw new HttpError('Maximaal 4 voorbeelden');
    out.examples = c.examples.map((e, i) => {
      const cap = clean(e.cap, 60);
      if (e.still) { if (!SITE_NAME.test(e.still)) throw new HttpError(`Voorbeeld ${i + 1}: ongeldige foto`); return { still: e.still, cap }; }
      if (!SITE_NAME.test(e.foto || '') || !SITE_NAME.test(e.portret || '')) throw new HttpError(`Voorbeeld ${i + 1}: zowel een foto als een tekening is nodig`);
      return { foto: e.foto, portret: e.portret, cap };
    });
    if (!out.examples.length) out.examples = null;
  }
  return out;
}
