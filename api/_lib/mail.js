// E-mail via de mailserver van mijndomein (SMTP). Zolang die nog niet is ingesteld,
// wordt de mail niet verstuurd maar wel bij de bestelling bewaard, zodat je in het beheer ziet wat er uit zou gaan.
import { describe, eur, weekLabel } from './core.js';
import bedrijf from '../../bedrijf.json' with { type: 'json' };
const B = (k, d = 'volgt') => bedrijf[k] || d;

const configured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const FROM = () => process.env.MAIL_FROM || 'Foto in Vorm <info@fotoinvorm.nl>';
export const SHOP = () => process.env.SHOP_EMAIL || 'info@fotoinvorm.nl';

let transporter;
async function transport() {
  if (transporter) return transporter;
  const nodemailer = (await import('nodemailer')).default;
  const port = +(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function layout(title, paras, button) {
  const body = paras.map(p => `<p style="margin:0 0 14px">${p}</p>`).join('');
  const btn = button ? `<p style="margin:22px 0"><a href="${esc(button.url)}" style="background:#1d1b18;color:#fff;text-decoration:none;padding:13px 22px;border-radius:999px;font-weight:600;display:inline-block">${esc(button.label)}</a></p>` : '';
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#f1ece4;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1d1b18;line-height:1.55;font-size:15px">
<div style="max-width:560px;margin:0 auto;background:#fbfaf8;border-radius:16px;padding:28px">
<p style="margin:0 0 18px"><img src="https://fotoinvorm.nl/img/logo-mail.png" alt="Foto in Vorm" width="77" height="60" style="display:block;height:60px;width:auto;border:0"></p>
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:26px;margin:0 0 16px">${esc(title)}</h1>${body}${btn}
<p style="margin:26px 0 0;font-size:13px;color:#57504a">Vragen? Beantwoord deze mail gewoon, dan helpen we je verder.<br>${esc(B('kvkNaam', B('naam')))} · ${esc(B('adres', ''))}, ${esc(B('postcodePlaats', ''))} · ${esc(B('email'))}${bedrijf.telefoon ? ' · ' + esc(bedrijf.telefoon) : bedrijf.instagram ? ' · Instagram @' + esc(bedrijf.instagram) : ''}${bedrijf.kvk ? ' · KvK ' + esc(bedrijf.kvk) : ''} · <a href="https://fotoinvorm.nl/voorwaarden" style="color:#57504a">voorwaarden</a></p>
</div></body></html>`;
}
const toText = html => html.replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '$2: $1').replace(/<br>/g, '\n').replace(/<\/p>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n{3,}/g, '\n\n').trim();

export async function send(order, { to, subject, html, replyTo }) {
  const entry = { at: new Date().toISOString(), to, subject, sent: false };
  if (configured()) {
    try {
      const t = await transport();
      await t.sendMail({ from: FROM(), to, subject, html, text: toText(html), ...(replyTo ? { replyTo } : {}) });
      entry.sent = true;
    } catch (e) { entry.error = String(e.message || e).slice(0, 200); console.error('mail', e); }
  } else entry.error = 'Mailserver nog niet ingesteld';
  if (order) { entry.text = toText(html).slice(0, 4000); (order.mails ||= []).push(entry); }
  return entry;
}

const link = (base, o) => `${base}/bestelling?id=${o.id}&t=${o.token}`;
const summary = o => `<b>${esc(o.id)}</b><br>${esc(describe(o))}${o.config.text ? `<br>Tekst op het voetje: “${esc(o.config.text)}”` : ''}${o.price.discount ? `<br>Korting (${esc(o.price.code)}): − ${eur(o.price.discount)}` : ''}<br>Totaal: ${eur(o.price.total)}`;

export const mails = {
  paidCustomer: (o, base) => ({
    to: o.customer.email, subject: `Bedankt voor je bestelling ${o.id}`,
    html: layout(`Bedankt, ${o.customer.name.split(' ')[0]}!`, [
      'We hebben je betaling ontvangen en gaan aan de slag met jullie portret.',
      summary(o),
      (o.photos?.length ? 'We hebben je foto ontvangen.' : '<b>We hebben nog geen foto van je.</b> Stuur hem via de knop hieronder, dan kunnen we beginnen.'),
      `Binnen 1–2 werkdagen krijg je de digitale proef per e-mail. We printen pas als jij akkoord bent.${o.slotWeek ? ` Je portret staat ingepland voor ${weekLabel(o.slotWeek)}.` : ''}`,
      `<span style="font-size:13px;color:#57504a">Goed om te weten: zolang je nog geen proef hebt gekregen, kun je kosteloos annuleren via je bestelpagina. Daarna is je portret maatwerk en geldt er geen bedenktijd (art. 6:230p onder f BW); je wettelijke garantie blijft gelden. Lees de <a href="${base}/voorwaarden" style="color:#57504a">algemene voorwaarden</a> (versie 15 december 2026).</span>`,
    ], { label: 'Bekijk je bestelling', url: link(base, o) }),
  }),
  paidShop: (o, base) => ({
    to: SHOP(), replyTo: o.customer.email, subject: `Nieuwe bestelling ${o.id} – ${eur(o.price.total)}${o.demo ? ' (test)' : ''}`,
    html: layout('Nieuwe bestelling', [
      summary(o),
      `${esc(o.customer.name)} · ${esc(o.customer.email)}${o.customer.phone ? ' · ' + esc(o.customer.phone) : ''}`,
      `Foto's: ${o.photos?.length || 0}${o.config.note ? `<br>Opmerking: ${esc(o.config.note)}` : ''}`,
      `Ingepland: ${o.slotWeek ? weekLabel(o.slotWeek) : '-'}`,
    ], { label: 'Open in het beheer', url: `${base}/beheer#${o.id}` }),
  }),
  proof: (o, base) => ({
    to: o.customer.email, subject: `Je digitale proef staat klaar (${o.id})`,
    html: layout('Je digitale proef staat klaar', [
      `Hoi ${esc(o.customer.name.split(' ')[0])}, de lijntekening van jullie portret is klaar. Bekijk hem via de knop hieronder.`,
      o.proofs?.at(-1)?.note ? `Toelichting: ${esc(o.proofs.at(-1).note)}` : '',
      'Ben je tevreden? Klik dan op <b>Akkoord</b>. Wil je iets anders? Laat het ons weten via dezelfde pagina. We printen pas na jouw akkoord.',
    ].filter(Boolean), { label: 'Bekijk je proef', url: link(base, o) }),
  }),
  feedbackShop: (o, base, msg) => ({
    to: SHOP(), replyTo: o.customer.email, subject: `Aanpassing gevraagd: ${o.id}`,
    html: layout('De klant wil iets aanpassen', [summary(o), `<b>Wens van de klant:</b><br>${esc(msg).replace(/\n/g, '<br>')}`], { label: 'Open in het beheer', url: `${base}/beheer#${o.id}` }),
  }),
  approvedShop: (o, base) => ({
    to: SHOP(), subject: `Akkoord: ${o.id} mag geprint worden`,
    html: layout('Ontwerp goedgekeurd', [summary(o), `Verzenden uiterlijk: ${new Date(o.shipBy).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}`], { label: 'Open in het beheer', url: `${base}/beheer#${o.id}` }),
  }),
  approvedCustomer: (o, base) => ({
    to: o.customer.email, subject: `Akkoord ontvangen, we gaan printen (${o.id})`,
    html: layout('Dank je, we gaan printen!', [
      'Je hebt het ontwerp goedgekeurd. We printen nu je portret, maken het bijpassende voetje en pakken alles zorgvuldig in.',
      `Je portret wordt uiterlijk ${new Date(o.shipBy).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })} verzonden.`,
    ], { label: 'Bekijk je bestelling', url: link(base, o) }),
  }),
  shipped: (o, base) => ({
    to: o.customer.email, subject: `Je portret is onderweg (${o.id})`,
    html: layout('Je portret is onderweg', [
      'Je lijnportret is zorgvuldig ingepakt en verzonden. Veel plezier ermee!',
      o.tracking ? (/^https?:\/\//.test(o.tracking) ? `Volg je pakket: <a href="${esc(o.tracking)}">${esc(o.tracking)}</a>` : `Track &amp; trace-code: <b>${esc(o.tracking)}</b>`) : '',
      'Blij met het resultaat? Op je bestelpagina kun je een review schrijven. Daar zijn we heel blij mee, en het helpt andere mensen kiezen.',
    ].filter(Boolean), { label: 'Bekijk je bestelling', url: link(base, o) }),
  }),
  orderReceived: (o, base) => ({
    to: o.customer.email, subject: `We hebben je bestelling ${o.id} ontvangen`,
    html: layout(`Dank je, ${o.customer.name.split(' ')[0]}!`, [
      'We hebben je bestelling goed ontvangen.',
      summary(o),
      `Binnen 1 werkdag sturen we je een betaalverzoek (Tikkie) per e-mail. Zodra je hebt betaald, gaan we aan de slag en krijg je binnen 1–2 werkdagen je digitale proef.`,
      o.photos?.length ? 'We hebben je foto ontvangen.' : '<b>We hebben nog geen foto van je.</b> Stuur hem via de knop hieronder.',
      `<span style="font-size:13px;color:#57504a">Zolang je nog geen proef hebt gekregen, kun je kosteloos annuleren via je bestelpagina. Daarna is je portret maatwerk en geldt er geen bedenktijd (art. 6:230p onder f BW); je wettelijke garantie blijft gelden. Lees de <a href="${base}/voorwaarden" style="color:#57504a">algemene voorwaarden</a>.</span>`,
    ], { label: 'Bekijk je bestelling', url: link(base, o) }),
  }),
  askReview: (o, base, google) => ({
    to: o.customer.email, subject: `Hoe bevalt je portret? (${o.id})`,
    html: layout(`Hoe bevalt je portret, ${esc(o.customer.name.split(' ')[0])}?`, [
      'Je portret is nu ongeveer een week bij je. We zijn heel benieuwd wat je ervan vindt!',
      'Wil je in een paar zinnen een review schrijven? Het kost je een minuutje en het helpt andere mensen enorm bij hun keuze.',
      google ? `Een review op Google is ook heel welkom: <a href="${esc(google)}">schrijf een Google-review</a>.` : '',
    ].filter(Boolean), { label: 'Schrijf een review', url: link(base, o) + '#review' }),
  }),
  reviewShop: (o, base) => ({
    to: SHOP(), subject: `Nieuwe review (${o.review.stars} sterren) – ${o.id}`,
    html: layout('Er is een nieuwe review', [
      `${'★'.repeat(o.review.stars)}${'☆'.repeat(5 - o.review.stars)} · ${esc(o.review.name)}`,
      `“${esc(o.review.text)}”`,
      o.review.publish ? 'De klant vindt het goed dat de review op de site komt. Keur hem goed in het beheer, dan staat hij erop.' : 'De klant wil <b>niet</b> dat de review op de site komt.',
    ], { label: 'Open het beheer', url: `${base}/beheer` }),
  }),
  newOrderShop: (o, base) => ({
    to: SHOP(), replyTo: o.customer.email, subject: `Nieuwe bestelling ${o.id} – stuur betaalverzoek ${eur(o.price.total)}`,
    html: layout('Nieuwe bestelling: stuur een betaalverzoek', [
      summary(o),
      `${esc(o.customer.name)} · ${esc(o.customer.email)}${o.customer.phone ? ' · ' + esc(o.customer.phone) : ''}`,
      `Stuur een Tikkie van <b>${eur(o.price.total)}</b> met omschrijving <b>${esc(o.id)}</b>. Plak de Tikkie-link daarna in het beheer, dan krijgt de klant hem ook per mail. Zet de bestelling op betaald zodra het geld binnen is.`,
    ], { label: 'Open in het beheer', url: `${base}/beheer#${o.id}` }),
  }),
  payRequest: (o, base) => ({
    to: o.customer.email, subject: `Betaalverzoek voor je bestelling ${o.id}`,
    html: layout('Je betaalverzoek staat klaar', [
      `Hoi ${esc(o.customer.name.split(' ')[0])}, hier is het betaalverzoek voor je portret.`,
      summary(o),
      'Zodra je hebt betaald, gaan we aan de slag. Binnen 1–2 werkdagen krijg je je digitale proef.',
    ], { label: `Betaal ${eur(o.price.total)}`, url: o.payment.link }),
  }),
  cancelled: (o, base, refunded) => ({
    to: o.customer.email, subject: `Je bestelling ${o.id} is geannuleerd`,
    html: layout('Je bestelling is geannuleerd', [
      `Hoi ${esc(o.customer.name.split(' ')[0])}, we hebben je annulering ontvangen. Je bestelling ${esc(o.id)} is geannuleerd.`,
      o.paidAt ? (refunded ? `We hebben ${eur(o.refund?.amount ?? o.price.total)} teruggestort. Het staat binnen een paar werkdagen op je rekening.` : `Je krijgt ${eur(o.price.total)} binnen 14 dagen terug op je rekening.`) : 'Er was nog niets betaald, dus je hoeft verder niets te doen.',
      'Jammer dat het deze keer niet doorgaat. Je bent altijd welkom voor een nieuw portret.',
    ]),
  }),
  cancelledShop: (o, base) => ({
    to: SHOP(), subject: `Geannuleerd door klant: ${o.id}`,
    html: layout('Bestelling geannuleerd door de klant', [summary(o), o.paidAt ? (o.refund?.status === 'ok' ? 'Automatisch terugbetaald via Mollie.' : '<b>Let op: nog terugbetalen.</b> Doe dit in het beheer of in Mollie.') : 'Was nog niet betaald.'], { label: 'Open in het beheer', url: `${base}/beheer#${o.id}` }),
  }),
  remindProof: (o, base, n) => ({
    to: o.customer.email, subject: `Je proef wacht nog op je reactie (${o.id})`,
    html: layout('Je proef wacht op je', [
      `Hoi ${esc(o.customer.name.split(' ')[0])}, ${n === 1 ? 'een paar dagen geleden' : 'alweer even geleden'} stuurden we je de digitale proef van jullie portret. We horen graag wat je ervan vindt.`,
      'Klopt alles? Klik op <b>Akkoord</b>, dan gaan we printen. Wil je iets anders? Laat het ons weten via dezelfde pagina.',
    ], { label: 'Bekijk je proef', url: link(base, o) }),
  }),
  remindPhoto: (o, base) => ({
    to: o.customer.email, subject: `We hebben je foto nog nodig (${o.id})`,
    html: layout('We hebben je foto nog nodig', [
      `Hoi ${esc(o.customer.name.split(' ')[0])}, dank je voor je bestelling! Om jullie portret te kunnen tekenen, hebben we nog een foto van je nodig.`,
      'Upload hem via de knop hieronder. Staan jullie op verschillende foto’s? Stuur ze dan allemaal mee.',
    ], { label: 'Foto sturen', url: link(base, o) }),
  }),
  contact: (m) => ({
    to: SHOP(), replyTo: m.email, subject: `Bericht via de website van ${m.name}`,
    html: layout('Nieuw bericht via de website', [`${esc(m.name)} · ${esc(m.email)}`, esc(m.message).replace(/\n/g, '<br>')]),
  }),
};
