import { capacity, handle, json } from './_lib/core.js';
import { demoMode } from './_lib/flow.js';

export const GET = handle(async () => {
  const c = await capacity();
  return json({ perWeek: c.perWeek, used: c.used, free: c.free, week: c.weekLabel, paused: c.paused, firstFreeLabel: c.firstFreeLabel, full: c.free === 0, test: demoMode() },
    200, { 'cache-control': 'public, max-age=0, s-maxage=20' });
});
