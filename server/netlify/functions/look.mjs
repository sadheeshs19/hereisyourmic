// Maneva server: one endpoint, /api/look.
// POST  { uid, shape, colour, image (base64 JPEG) }  -> starts a look with fal.ai, returns { id, freeLeft }
// GET   ?id=&uid=                                    -> { status: waiting | done | failed, url }
// GET   ?uid=&usage=1                                -> { freeLeft }
//
// Environment variables (set in Netlify, never in the app):
//   FAL_KEY            fal.ai API key (without it, every call answers not_configured)
//   RC_SECRET_KEY      RevenueCat secret API key (v1), to check Pro
//   FREE_LOOKS         free looks per user (default 2)
//   PRO_DAILY_LIMIT    looks per day for Pro (default 20), TRIAL_DAILY_LIMIT during a free trial (default 8)
//   IP_FREE_DAILY      free looks per network per day, to slow down reinstall abuse (default 6)
import { getStore } from '@netlify/blobs';
import STYLES from './styles.json' with { type: 'json' };

const MODEL = 'fal-ai/nano-banana/edit';
const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d);
const FREE = num(process.env.FREE_LOOKS, 2);
const PRO_DAILY = num(process.env.PRO_DAILY_LIMIT, 20);
const TRIAL_DAILY = num(process.env.TRIAL_DAILY_LIMIT, 8);
const IP_DAILY = num(process.env.IP_FREE_DAILY, 6);

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const today = () => new Date().toISOString().slice(0, 10);
const validUid = uid => typeof uid === 'string' && /^mnv_[a-z0-9]{8,40}$/.test(uid);

function buildPrompt(shape, colour) {
  const s = shape ? STYLES[shape] : null;
  const c = colour ? STYLES[colour] : null;
  if ((shape && !s) || (colour && (!c || c.group !== 'colour')) || (!s && !c) || (s && s.group === 'colour')) return null;
  const change = [s?.prompt, c ? `with ${c.prompt}` : null].filter(Boolean).join(', ');
  return (
    `Edit this photo so the woman's hair becomes ${change}. ` +
    'Change only the hair. Keep the same person: identical face, features, skin, makeup, expression, head angle, clothing, background, lighting and framing. ' +
    'Make it look like a real photo taken right after a salon visit, with a natural hairline and realistic strands.'
  );
}

// Pro check against RevenueCat: { pro, trial }
async function proStatus(uid) {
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

async function usage(store, uid) {
  const u = (await store.get(`user/${uid}`, { type: 'json' })) || { freeUsed: 0, day: today(), dayCount: 0 };
  if (u.day !== today()) Object.assign(u, { day: today(), dayCount: 0 });
  return u;
}

export default async (req, context) => {
  const store = globalThis.__manevaStore || getStore('maneva');
  const url = new URL(req.url);
  const falKey = process.env.FAL_KEY;

  if (req.method === 'GET') {
    const uid = url.searchParams.get('uid');
    if (!validUid(uid)) return json({ error: 'bad_request' }, 400);
    if (url.searchParams.get('usage')) {
      const u = await usage(store, uid);
      return json({ freeLeft: Math.max(0, FREE - u.freeUsed) });
    }
    const id = url.searchParams.get('id') || '';
    const job = await store.get(`job/${id}`, { type: 'json' });
    if (!job || job.uid !== uid) return json({ status: 'failed', message: 'This look could not be found.' }, 404);
    if (!falKey) return json({ error: 'not_configured' }, 503);
    const s = await fetch(job.status_url, { headers: { Authorization: `Key ${falKey}` } });
    const sj = await s.json().catch(() => ({}));
    if (sj.status === 'COMPLETED') {
      const r = await fetch(job.response_url, { headers: { Authorization: `Key ${falKey}` } });
      const rj = await r.json().catch(() => ({}));
      const img = rj?.images?.[0]?.url;
      if (img) return json({ status: 'done', url: img });
      return json({ status: 'failed', message: 'This look did not work on that photo. Try a clearer, front-facing photo.' });
    }
    if (sj.status === 'IN_QUEUE' || sj.status === 'IN_PROGRESS') return json({ status: 'waiting' });
    return json({ status: 'failed', message: 'This look did not work. Please try again.' });
  }

  if (req.method !== 'POST') return json({ error: 'bad_request' }, 405);
  if (!falKey) return json({ error: 'not_configured' }, 503);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const { uid, shape, colour, image } = body || {};
  if (!validUid(uid)) return json({ error: 'bad_request' }, 400);
  const prompt = buildPrompt(shape, colour);
  if (!prompt) return json({ error: 'bad_request', message: 'Unknown look.' }, 400);
  if (typeof image !== 'string' || image.length < 1000 || image.length > 4_000_000) return json({ error: 'bad_photo', message: 'That photo could not be read.' }, 400);

  const u = await usage(store, uid);
  const { pro, trial } = await proStatus(uid);
  if (pro) {
    if (u.dayCount >= (trial ? TRIAL_DAILY : PRO_DAILY)) return json({ error: 'daily_limit' }, 429);
  } else {
    if (u.freeUsed >= FREE) return json({ error: 'free_used', freeLeft: 0 }, 402);
    const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
    const ipKey = `ip/${today()}/${ip}`;
    const ipCount = (await store.get(ipKey, { type: 'json' })) || 0;
    if (ipCount >= IP_DAILY) return json({ error: 'free_used', freeLeft: 0 }, 402);
    await store.setJSON(ipKey, ipCount + 1);
  }

  const sub = await fetch(`https://queue.fal.run/${MODEL}`, {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
      // Ask fal not to keep the photo in its request history, and to delete the result image after a day.
      // Set FAL_KEEP_IO=1 if results stop coming back (to be confirmed with the first real looks).
      ...(process.env.FAL_KEEP_IO === '1' ? {} : { 'X-Fal-Store-IO': '0' }),
      'X-Fal-Object-Lifecycle-Preference': JSON.stringify({ expiration_duration_seconds: 86400 }),
    },
    body: JSON.stringify({
      prompt,
      image_urls: [`data:image/jpeg;base64,${image}`],
      num_images: 1,
      output_format: 'jpeg',
      aspect_ratio: '3:4',
    }),
  });
  const sj = await sub.json().catch(() => ({}));
  if (!sub.ok || !sj.request_id) return json({ error: 'server', message: 'The style service is busy. Please try again.' }, 502);

  await store.setJSON(`job/${sj.request_id}`, { uid, status_url: sj.status_url, response_url: sj.response_url, at: Date.now() });
  if (pro) u.dayCount += 1;
  else u.freeUsed += 1;
  u.dayCount = pro ? u.dayCount : u.dayCount + 1;
  await store.setJSON(`user/${uid}`, u);
  return json({ id: sj.request_id, freeLeft: pro ? undefined : Math.max(0, FREE - u.freeUsed) });
};

export const config = { path: '/api/look' };
