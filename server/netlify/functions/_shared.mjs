// Shared helpers for the Bocado server functions.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d);
export const FREE = num(process.env.FREE_SCANS, 3);
export const PRO_DAILY = num(process.env.PRO_DAILY_LIMIT, 30);
export const TRIAL_DAILY = num(process.env.TRIAL_DAILY_LIMIT, 10);
export const IP_DAILY = num(process.env.IP_FREE_DAILY, 8);
// Ceiling on analyses a day across everyone, so the AI bill can never run away. 0 switches the AI off.
export const MAX_DAILY = num(process.env.MAX_DAILY_SCANS, 500);

export const store = () => globalThis.__bocadoStore || getStore('bocado');
export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export const today = () => new Date().toISOString().slice(0, 10);
export const validUid = uid => typeof uid === 'string' && /^bcd_[a-z0-9]{8,40}$/.test(uid);
export const validId = id => typeof id === 'string' && /^[a-z0-9]{10,40}$/.test(id);

// Pro check against RevenueCat: { pro, trial }
export async function proStatus(uid) {
  const key = process.env.RC_SECRET_KEY;
  if (!key) return { pro: false, trial: false };
  try {
    const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(uid)}`, { headers: { Authorization: `Bearer ${key}` } });
    if (!r.ok) return { pro: false, trial: false };
    const j = await r.json();
    const ent = j?.subscriber?.entitlements?.pro;
    const active = !!ent && (!ent.expires_date || new Date(ent.expires_date) > new Date());
    const sub = ent?.product_identifier ? j.subscriber.subscriptions?.[ent.product_identifier] : null;
    return { pro: active, trial: active && sub?.period_type === 'trial' };
  } catch {
    return { pro: false, trial: false };
  }
}

export async function usage(s, uid) {
  const u = (await s.get(`user/${uid}`, { type: 'json' })) || { freeUsed: 0, day: today(), dayCount: 0 };
  if (u.day !== today()) Object.assign(u, { day: today(), dayCount: 0 });
  return u;
}

// Shared secret between the two functions, so only /api/scan can start the background step.
export const internalSecret = () =>
  process.env.INTERNAL_SECRET || createHash('sha256').update('bocado-internal:' + (process.env.ANTHROPIC_API_KEY || '')).digest('hex');
