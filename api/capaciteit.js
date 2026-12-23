import { capacity, getSettings, getSiteConfig, handle, json } from './_lib/core.js';
import { demoMode, payMode } from './_lib/flow.js';
import { getInsta, publicInsta } from './_lib/insta.js';
import { publicReviews } from './_lib/reviews.js';

export const GET = handle(async () => {
  const [c, settings, site, insta, reviews] = await Promise.all([capacity(), getSettings(), getSiteConfig(), getInsta().catch(() => null), publicReviews().catch(() => null)]); const d = settings.discount;
  return json({ perWeek: c.perWeek, used: c.used, free: c.free, week: c.weekLabel, paused: c.paused, firstFreeLabel: c.firstFreeLabel, full: c.free === 0, test: demoMode(), payMode: payMode(),
    discount: d.active ? { code: d.code, percent: d.percent, firstOnly: d.firstOnly } : null, site, insta: publicInsta(insta), prices: settings.prices, reviews },
    200, { 'cache-control': 'public, max-age=0, s-maxage=20' });
});
