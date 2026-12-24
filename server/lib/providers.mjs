// Image APIs. Pick one with IMAGE_PROVIDER; each needs only its own key.
// Prices are list prices checked on 24 Dec 2026. Recheck before launch.
const TIMEOUT_MS = 50_000; // Netlify stops a normal function at 60 seconds.

export class RenderError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

async function toBase64(url) {
  if (url.startsWith('data:')) return url.slice(url.indexOf(',') + 1);
  const r = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new RenderError('provider');
  return Buffer.from(await r.arrayBuffer()).toString('base64');
}

// fal.ai, FLUX.2 [klein] 4B edit: $0.014 for the first megapixel, $0.001 for each extra one.
const fal = {
  key: () => process.env.FAL_KEY,
  async render({ prompt, image, size }) {
    const model = process.env.FAL_MODEL || 'fal-ai/flux-2/klein/4b/distilled/edit';
    const r = await fetch(`https://fal.run/${model}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${process.env.FAL_KEY}`,
        'Content-Type': 'application/json',
        // Ask fal not to keep the request, and to drop any output file after an hour.
        'X-Fal-Store-IO': '0',
        'X-Fal-Object-Lifecycle-Preference': JSON.stringify({ expiration_duration_seconds: 3600 }),
      },
      body: JSON.stringify({
        prompt,
        image_urls: [`data:image/jpeg;base64,${image}`],
        image_size: size,
        num_images: 1,
        output_format: 'jpeg',
        sync_mode: true,
        enable_safety_checker: true,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!r.ok) {
      console.error('fal error', r.status);
      throw new RenderError('provider');
    }
    const j = await r.json();
    if (j?.has_nsfw_concepts?.[0]) throw new RenderError('unsafe');
    const url = j?.images?.[0]?.url;
    if (!url) throw new RenderError('provider');
    return toBase64(url);
  },
};

// Google Gemini image models: about $0.034 at 1K and $0.05 at 2K. Dearer, kept as the quality fallback.
const RATIOS = { '1:1': 1, '3:4': 3 / 4, '4:3': 4 / 3, '9:16': 9 / 16, '16:9': 16 / 9, '2:3': 2 / 3, '3:2': 3 / 2 };
const gemini = {
  key: () => process.env.GEMINI_API_KEY,
  async render({ prompt, image, size, hd }) {
    const want = size.width / size.height;
    const aspect = Object.entries(RATIOS).sort((a, b) => Math.abs(Math.log(a[1] / want)) - Math.abs(Math.log(b[1] / want)))[0][0];
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || 'gemini-nano-banana-2.1',
        input: [
          { type: 'text', text: prompt },
          { type: 'image', mime_type: 'image/jpeg', data: image },
        ],
        response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: aspect, image_size: hd ? '2K' : '1K' },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!r.ok) {
      console.error('gemini error', r.status);
      throw new RenderError('provider');
    }
    const j = await r.json();
    const img = (j?.steps ?? []).filter(s => s.type === 'model_output').flatMap(s => s.content ?? []).find(c => c.type === 'image' && c.data);
    if (!img) throw new RenderError('unsafe');
    return img.data;
  },
};

export function provider() {
  const name = process.env.IMAGE_PROVIDER || 'fal';
  const p = { fal, gemini }[name];
  return p && p.key() ? p : null;
}
