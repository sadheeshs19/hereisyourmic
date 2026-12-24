// /api/redesign
//   GET  ?uid=   -> { ready, freeLeft }
//   POST { uid, image: base64 JPEG, room, style, change, tone? }
//        -> { image: base64 JPEG, width, height, hd, freeLeft }
// The photo goes to the image API and the result goes straight back to the phone.
// Neither is written to storage or logs here; only render counts are kept.
import { createHash } from 'node:crypto';
import { jpegSize, outputSize } from '../../lib/image.mjs';
import { freeLeft, LimitError, reserve } from '../../lib/limits.mjs';
import { proStatus } from '../../lib/pro.mjs';
import { buildPrompt, validChoices } from '../../lib/prompt.mjs';
import { provider } from '../../lib/providers.mjs';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const validUid = u => typeof u === 'string' && /^rlk_[a-f0-9]{32}$/.test(u);

export default async (req, context) => {
  // Both keys are needed: without the RevenueCat one, paying users would be treated as free.
  const p = process.env.RC_SECRET_KEY ? provider() : null;
  if (req.method === 'GET') {
    const uid = new URL(req.url).searchParams.get('uid');
    if (!validUid(uid)) return json({ error: 'bad_request' }, 400);
    return json({ ready: !!p, freeLeft: await freeLeft(uid) });
  }
  if (req.method !== 'POST') return json({ error: 'bad_request' }, 405);
  if (!p) return json({ error: 'not_configured' }, 503);

  const body = await req.json().catch(() => null);
  if (!body || !validUid(body.uid) || !validChoices(body)) return json({ error: 'bad_request' }, 400);
  if (typeof body.image !== 'string' || body.image.length < 1000 || body.image.length > 4_000_000) return json({ error: 'bad_photo' }, 400);
  const size = jpegSize(Buffer.from(body.image, 'base64'));
  if (!size || size.width < 256 || size.height < 256 || Math.max(size.width / size.height, size.height / size.width) > 3) return json({ error: 'bad_photo' }, 400);

  let status;
  try {
    status = await proStatus(body.uid);
  } catch (e) {
    console.error('pro check failed', e?.message);
    return json({ error: 'busy' }, 503);
  }

  // Networks are counted by a one-way code, not the address itself.
  const ip = createHash('sha256').update(`${process.env.IP_SALT || 'roomlark'}|${context?.ip || 'unknown'}`).digest('hex').slice(0, 24);
  let undo;
  try {
    undo = await reserve({ uid: body.uid, ip, ...status });
  } catch (e) {
    const code = e instanceof LimitError ? e.code : 'busy';
    return json({ error: code }, code === 'free_used' ? 402 : code === 'busy' ? 503 : 429);
  }

  try {
    const hd = status.pro;
    const out = outputSize(size, hd ? 3 : 1);
    const image = await p.render({ prompt: buildPrompt(body), image: body.image, size: out, hd });
    if (image.length > 5_500_000) throw new Error('result too large');
    return json({ image, ...out, hd, freeLeft: status.pro ? undefined : await freeLeft(body.uid) });
  } catch (e) {
    await undo();
    console.error('render failed', e?.code || e?.name);
    return json({ error: e?.code === 'unsafe' ? 'unsafe' : 'render_failed' }, 502);
  }
};

export const config = { path: '/api/redesign' };
