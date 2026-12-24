// Runs every hour and deletes what the privacy policy says is not kept:
// results after a day, stray photos after an hour, and yesterday's counters.
import { store, today } from './_shared.mjs';

const HOUR = 3_600_000;
// Job ids start with the time they were made, in base 36 (see newId in scan.mjs).
const madeAt = id => parseInt(id.slice(0, 8), 36);

export default async () => {
  const s = store();
  const now = Date.now();
  const drop = async (prefix, old) => {
    const { blobs } = await s.list({ prefix });
    const keys = blobs.map(b => b.key).filter(k => old(k.slice(prefix.length)));
    for (let i = 0; i < keys.length; i += 20) await Promise.all(keys.slice(i, i + 20).map(k => s.delete(k)));
  };
  await drop('img/', id => now - madeAt(id) > HOUR);
  await drop('job/', id => now - madeAt(id) > 24 * HOUR);
  await drop('ip/', k => !k.startsWith(today()));
  await drop('total/', k => k !== today());
};

export const config = { schedule: '@hourly' };
