// Reviews: alleen van echte klanten (vanaf hun eigen bestelpagina, na verzending)
// en pas zichtbaar op de site nadat het beheer ze heeft goedgekeurd.
import { HttpError, clean } from './core.js';
import { readLatest, writeVersion, listFiles, delFiles } from './store.js';

export function cleanReview(b) {
  const stars = Math.round(+b.stars);
  if (!(stars >= 1 && stars <= 5)) throw new HttpError('Kies 1 tot 5 sterren');
  const text = clean(b.text, 800);
  if (text.length < 5) throw new HttpError('Schrijf een paar woorden over je portret');
  const name = clean(b.name, 40) || 'Klant';
  return { stars, text, name, publish: !!b.publish };
}

export async function publicReviews() {
  const d = await readLatest('reviews/');
  return d?.reviews?.length ? d.reviews : null;
}

// Zet de lijst met goedgekeurde reviews opnieuw neer (nieuwste eerst, maximaal 12)
export async function rebuildReviews(orders) {
  const reviews = orders
    .filter(o => o.review?.status === 'goedgekeurd' && o.review.publish)
    .sort((a, b) => (a.review.at < b.review.at ? 1 : -1))
    .slice(0, 12)
    .map(o => ({ stars: o.review.stars, text: o.review.text, name: o.review.name, at: o.review.at.slice(0, 10) }));
  await writeVersion('reviews/', { reviews, updatedAt: new Date().toISOString() });
  const versions = (await listFiles('reviews/')).map(f => f.pathname).sort();
  await delFiles(versions.slice(0, -3));
  return reviews.length;
}
