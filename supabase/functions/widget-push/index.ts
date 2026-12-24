// Optional. Asks Apple to refresh the TwoPad widget (WidgetKit push, iOS 26 and later).
// iOS still decides when the widget redraws. Without this function the widget refreshes from
// the notification extension, when the app is opened, and on its own timeline.
//
// Secrets (supabase secrets set ...): WIDGET_PUSH_SECRET, APNS_KEY_P8, APNS_KEY_ID, APPLE_TEAM_ID.
// Optional: APNS_HOST=api.sandbox.push.apple.com for development builds.
declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Promise<Response>): void };

const TOPIC = 'com.snowpark.twopad.push-type.widgets';
const env = (k: string) => Deno.env.get(k) ?? '';
const b64u = (d: ArrayBuffer | string) =>
  btoa(typeof d === 'string' ? d : String.fromCharCode(...new Uint8Array(d))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let cached: { jwt: string; at: number } | null = null;
async function jwt() {
  const now = Math.floor(Date.now() / 1000);
  if (cached && now - cached.at < 2400) return cached.jwt;
  const der = Uint8Array.from(atob(env('APNS_KEY_P8').replace(/-----[^-]+-----|\\n|\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = `${b64u(JSON.stringify({ alg: 'ES256', kid: env('APNS_KEY_ID') }))}.${b64u(JSON.stringify({ iss: env('APPLE_TEAM_ID'), iat: now }))}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head));
  cached = { jwt: `${head}.${b64u(sig)}`, at: now };
  return cached.jwt;
}

Deno.serve(async (req) => {
  const secret = env('WIDGET_PUSH_SECRET');
  if (!secret || req.headers.get('x-twopad-secret') !== secret) return new Response('no', { status: 401 });
  const { token } = await req.json().catch(() => ({}));
  if (!/^[0-9a-f]{32,400}$/.test(token ?? '')) return new Response('bad token', { status: 400 });
  const r = await fetch(`https://${env('APNS_HOST') || 'api.push.apple.com'}/3/device/${token}`, {
    method: 'POST',
    headers: { authorization: `bearer ${await jwt()}`, 'apns-topic': TOPIC, 'apns-push-type': 'widgets', 'apns-priority': '5' },
    body: JSON.stringify({ aps: { 'content-changed': true } }),
  });
  return new Response(r.ok ? 'ok' : await r.text(), { status: r.ok ? 200 : 502 });
});
