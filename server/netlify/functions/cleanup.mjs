// Once a day, deletes counters that are no longer needed (kept: the lifetime free-render count).
import { store } from '../../lib/limits.mjs';

export default async () => {
  const s = store();
  const keepDays = new Set([0, 1].map(n => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10)));
  const month = new Date().toISOString().slice(0, 7);
  for (const prefix of ['ip/', 'pro-day/', 'pro-month/', 'all/', 'free-all/']) {
    const { blobs } = await s.list({ prefix });
    for (const { key } of blobs) {
      const when = key.split('/')[1];
      if (prefix === 'pro-month/' ? when !== month : !keepDays.has(when)) await s.delete(key);
    }
  }
};

export const config = { schedule: '@daily' };
