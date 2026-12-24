// Bocado server: /api/scan
// POST  { uid, image?: base64 JPEG, text?: string, note?: string, country?: 'MX'|'ES'|... }
//        -> checks free scans / Pro, queues the analysis, returns { id, freeLeft }
// GET   ?id=&uid=          -> { status: waiting | done | failed, meal?, message? }
// GET   ?uid=&usage=1      -> { freeLeft }
//
// The analysis itself runs in scan-background (up to 15 minutes), because a
// photo can take longer than a normal function is allowed to run.
//
// Environment variables (set in Netlify, never in the app):
//   ANTHROPIC_API_KEY  Claude API key (without it, every call answers not_configured)
//   BOCADO_MODEL       Claude model (default claude-opus-5-5)
//   RC_SECRET_KEY      RevenueCat secret API key (v1), to check Pro
//   FREE_SCANS (3), PRO_DAILY_LIMIT (30), TRIAL_DAILY_LIMIT (10), IP_FREE_DAILY (8)
//   MAX_DAILY_SCANS (500)  ceiling a day across everyone, to cap the AI bill
import { FREE, internalSecret, IP_DAILY, MAX_DAILY, PRO_DAILY, TRIAL_DAILY, json, proStatus, store, today, usage, validId, validUid } from './_shared.mjs';

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 12);

export default async (req, context) => {
  const s = store();
  const url = new URL(req.url);
  const configured = !!process.env.ANTHROPIC_API_KEY;

  if (req.method === 'GET') {
    const uid = url.searchParams.get('uid');
    if (!validUid(uid)) return json({ error: 'bad_request' }, 400);
    if (url.searchParams.get('usage')) {
      const u = await usage(s, uid);
      return json({ freeLeft: Math.max(0, FREE - u.freeUsed) });
    }
    const id = url.searchParams.get('id') || '';
    if (!validId(id)) return json({ status: 'failed', message: 'No encontramos este análisis.' }, 404);
    const job = await s.get(`job/${id}`, { type: 'json' });
    if (!job || job.uid !== uid) return json({ status: 'failed', message: 'No encontramos este análisis.' }, 404);
    if (job.status === 'done') return json({ status: 'done', meal: job.meal });
    if (job.status === 'failed') return json({ status: 'failed', message: job.message });
    // A job stuck for more than 3 minutes is given up on.
    if (Date.now() - job.at > 180_000) return json({ status: 'failed', message: 'Tardó demasiado. Inténtalo de nuevo.' });
    return json({ status: 'waiting' });
  }

  if (req.method !== 'POST') return json({ error: 'bad_request' }, 405);
  if (!configured) return json({ error: 'not_configured' }, 503);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const { uid, image, text, note, country } = body || {};
  if (!validUid(uid)) return json({ error: 'bad_request' }, 400);
  const hasImage = typeof image === 'string' && image.length >= 1000 && image.length <= 4_000_000;
  const cleanText = typeof text === 'string' ? text.trim().slice(0, 400) : '';
  if (!hasImage && !cleanText) return json({ error: 'bad_photo', message: 'No pudimos leer esa foto.' }, 400);

  const totalKey = `total/${today()}`;
  const total = (await s.get(totalKey, { type: 'json' })) || 0;
  if (total >= MAX_DAILY) return json({ error: 'server', message: 'Hoy hay demasiados análisis. Inténtalo mañana o añade la comida a mano.' }, 503);

  const u = await usage(s, uid);
  const { pro, trial } = await proStatus(uid);
  if (pro) {
    if (u.dayCount >= (trial ? TRIAL_DAILY : PRO_DAILY)) return json({ error: 'daily_limit' }, 429);
  } else {
    if (u.freeUsed >= FREE) return json({ error: 'free_used', freeLeft: 0 }, 402);
    const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
    const ipKey = `ip/${today()}/${ip}`;
    const ipCount = (await s.get(ipKey, { type: 'json' })) || 0;
    if (ipCount >= IP_DAILY) return json({ error: 'free_used', freeLeft: 0 }, 402);
    await s.setJSON(ipKey, ipCount + 1);
  }

  const id = newId();
  // The photo is kept only until the background step has read it.
  if (hasImage) await s.set(`img/${id}`, image);
  await s.setJSON(`job/${id}`, {
    uid,
    status: 'waiting',
    at: Date.now(),
    hasImage,
    text: cleanText,
    note: typeof note === 'string' ? note.trim().slice(0, 300) : '',
    country: typeof country === 'string' && /^[A-Z]{2}$/.test(country) ? country : '',
  });

  const kick = await fetch(new URL('/.netlify/functions/scan-background', url.origin), {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-bocado-internal': internalSecret() },
    body: JSON.stringify({ id }),
  }).catch(() => null);
  if (!kick || (kick.status !== 202 && !kick.ok)) {
    await s.delete(`img/${id}`).catch(() => {});
    return json({ error: 'server', message: 'El servicio está ocupado. Inténtalo de nuevo.' }, 502);
  }

  await s.setJSON(totalKey, total + 1);
  if (pro) u.dayCount += 1;
  else {
    u.freeUsed += 1;
    u.dayCount += 1;
  }
  await s.setJSON(`user/${uid}`, u);
  return json({ id, freeLeft: pro ? undefined : Math.max(0, FREE - u.freeUsed) });
};

export const config = { path: '/api/scan' };
