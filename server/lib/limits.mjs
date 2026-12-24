// Spending limits. Every render is counted BEFORE the image API is called and
// given back if it fails, so retries and double taps cannot run up a bill.
import { getStore } from '@netlify/blobs';

const num = (v, d) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : d);
export const LIMITS = () => ({
  free: num(process.env.FREE_RENDERS, 1), // per install, for life
  ipDaily: num(process.env.IP_FREE_DAILY, 3), // free renders per network per day
  freeDaily: num(process.env.FREE_DAILY_TOTAL, 200), // free renders for everyone per day
  totalDaily: num(process.env.TOTAL_DAILY, 1500), // all renders per day: the emergency brake
  trialDaily: num(process.env.TRIAL_DAILY, 10),
  proDaily: num(process.env.PRO_DAILY, 30),
  proMonthly: num(process.env.PRO_MONTHLY, 300),
});

export const store = () => globalThis.__roomlarkStore || getStore({ name: 'roomlark', consistency: 'strong' });
const day = () => new Date().toISOString().slice(0, 10);
const month = () => day().slice(0, 7);

export class LimitError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

// Changes a counter with a compare-and-set, so two requests at once can't both take the last render.
async function bump(s, key, by, max) {
  for (let i = 0; i < 8; i++) {
    const cur = await s.getWithMetadata(key, { type: 'json' });
    const n = cur?.data?.n ?? 0;
    if (by > 0 && n + by > max) return false;
    const next = { n: Math.max(0, n + by) };
    const res = await s.setJSON(key, next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res.modified) return true;
    await new Promise(r => setTimeout(r, 20 + Math.random() * 80));
  }
  throw new LimitError('busy');
}

export async function freeLeft(uid) {
  const cur = await store().get(`free/${uid}`, { type: 'json' });
  return Math.max(0, LIMITS().free - (cur?.n ?? 0));
}

// Takes one render from every counter that applies. Returns a function that gives it back.
export async function reserve({ uid, ip, pro, trial }) {
  const s = store();
  const L = LIMITS();
  const steps = pro
    ? [
        [`pro-day/${day()}/${uid}`, trial ? L.trialDaily : L.proDaily, 'daily_limit'],
        [`pro-month/${month()}/${uid}`, L.proMonthly, 'monthly_limit'],
        [`all/${day()}`, L.totalDaily, 'busy'],
      ]
    : [
        [`free/${uid}`, L.free, 'free_used'],
        [`ip/${day()}/${ip}`, L.ipDaily, 'free_paused'],
        [`free-all/${day()}`, L.freeDaily, 'free_paused'],
        [`all/${day()}`, L.totalDaily, 'busy'],
      ];
  const taken = [];
  const undo = async () => {
    for (const k of taken.splice(0)) await bump(s, k, -1).catch(() => {});
  };
  try {
    for (const [key, max, code] of steps) {
      if (!(await bump(s, key, 1, max))) throw new LimitError(code);
      taken.push(key);
    }
  } catch (e) {
    await undo();
    throw e;
  }
  return undo;
}
