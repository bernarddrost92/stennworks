// Dagelijkse taak (Vercel Cron, elke ochtend): herinneringen sturen en oude gegevens opruimen,
// zoals beloofd in de voorwaarden en het privacybeleid.
import { getSettings, handle, isAdmin, json, listOrders, log, safeEqual, saveOrder, siteUrl, HttpError } from './_lib/core.js';
import { mails, send } from './_lib/mail.js';
import { delFiles, listFiles } from './_lib/store.js';
import { refreshInsta } from './_lib/insta.js';

const DAY = 864e5;
const ago = d => (Date.now() - new Date(d).getTime()) / DAY;

export async function run(base, { dry = false } = {}) {
  const done = { proefHerinnering: [], fotoHerinnering: [], fotosVerwijderd: [], onbetaaldVerwijderd: [], berichtenVerwijderd: 0 };
  const googleReview = (await getSettings()).googleReview || '';
  for (const o of await listOrders()) {
    let changed = false;
    // 1. Proef niet beantwoord: herinnering na 3 en na 10 dagen
    if (o.status === 'proef' && o.proofs?.length) {
      const since = ago(o.proofs.at(-1).at), sent = (o.reminders ||= {}).proof ||= [];
      const due = since >= 10 ? 2 : since >= 3 ? 1 : 0;
      const sentForThisProof = sent.filter(r => r.proof === o.proofs.length).length;
      if (due > sentForThisProof) {
        done.proefHerinnering.push(o.id);
        if (!dry) { await send(o, mails.remindProof(o, base, due)); sent.push({ at: new Date().toISOString(), proof: o.proofs.length }); log(o, `Herinnering proef ${due} verstuurd`); changed = true; }
      }
    }
    // 2. Betaald maar nog geen foto: één herinnering na 2 dagen
    if (o.status === 'betaald' && !(o.photos || []).length && o.paidAt && ago(o.paidAt) >= 2 && !o.reminders?.photo) {
      done.fotoHerinnering.push(o.id);
      if (!dry) { await send(o, mails.remindPhoto(o, base)); (o.reminders ||= {}).photo = new Date().toISOString(); log(o, 'Herinnering foto verstuurd'); changed = true; }
    }
    // 3. Foto's wissen 30 dagen na verzending of annulering
    const endAt = o.status === 'verzonden' ? o.shippedAt : o.status === 'geannuleerd' ? (o.cancelledAt || o.updatedAt) : null;
    if (endAt && ago(endAt) >= 30 && (o.photos || []).length) {
      done.fotosVerwijderd.push(o.id);
      if (!dry) { await delFiles(o.photos.map(p => p.path)); log(o, `${o.photos.length} foto('s) automatisch verwijderd (30 dagen na afronding)`); o.photos = []; o.photosDeleted = true; changed = true; }
    }
    // 3b. Een week na verzending vragen om een review (één keer)
    if (o.status === 'verzonden' && o.shippedAt && ago(o.shippedAt) >= 7 && !o.review && !o.reminders?.review && !o.demo) {
      (done.reviewGevraagd ||= []).push(o.id);
      if (!dry) { await send(o, mails.askReview(o, base, googleReview)); (o.reminders ||= {}).review = new Date().toISOString(); log(o, 'Gevraagd om een review'); changed = true; }
    }
    if (changed) await saveOrder(o);
    // 4. Nooit betaalde bestellingen na 3 maanden helemaal verwijderen
    if (o.status === 'nieuw' && ago(o.createdAt) >= 90) {
      done.onbetaaldVerwijderd.push(o.id);
      if (!dry) {
        const files = [...await listFiles(`orders/${o.id}/`), ...await listFiles(`photos/${o.id}/`), ...await listFiles(`proofs/${o.id}/`)];
        await delFiles(files.map(f => f.pathname));
      }
    }
  }
  // 5. Contactberichten na 1 jaar verwijderen
  const old = (await listFiles('messages/')).filter(f => ago(f.uploadedAt) >= 365);
  done.berichtenVerwijderd = old.length;
  if (!dry && old.length) await delFiles(old.map(f => f.pathname));
  // 6. Instagram-strook verversen (als er een feed is gekoppeld)
  if (!dry) {
    const feed = (await getSettings()).instaFeed;
    if (feed) try { done.instagram = (await refreshInsta(feed)).posts; } catch (x) { done.instagram = 'fout: ' + x.message; }
  }
  return done;
}

export const GET = handle(async req => {
  const auth = req.headers.get('authorization') || '';
  const cron = process.env.CRON_SECRET && safeEqual(auth, `Bearer ${process.env.CRON_SECRET}`);
  if (!cron && !isAdmin(req)) throw new HttpError('Niet toegestaan', 401);
  const dry = new URL(req.url).searchParams.get('proef') === '1';
  return json({ ok: true, dry, ...(await run(siteUrl(req), { dry })) });
});
