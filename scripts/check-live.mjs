// Plays two people and a stranger on the REAL Firebase project, with the app's own code, then erases them.
// EAS runs it before every store build, so a build whose backend does not work is never made.
// By hand: put both EXPO_PUBLIC_FIREBASE_ values in the environment, then npm run check:live
// Never prints a value.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, deleteUser, getAuth, signInAnonymously } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getDoc, getFirestore, setLogLevel, terminate } from 'firebase/firestore';
import { Cloud } from '../src/lib/cloud.ts';
import { couple } from '../tests/story.mjs';

if (process.argv.includes('--eas') && process.env.EAS_BUILD_PROFILE !== 'production') process.exit(0); // the demo build has no backend
const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID; const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY; const local = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR;
if (!projectId || !apiKey) { console.error('Set EXPO_PUBLIC_FIREBASE_PROJECT_ID and EXPO_PUBLIC_FIREBASE_API_KEY first.'); process.exit(1); }
setLogLevel('silent');
const rest = `${local ? `http://${local}:8180` : 'https://firestore.googleapis.com'}/v1/projects/${projectId}/databases/(default)/documents/widgets/`;
const people = [];
const step = (what) => console.log(`ok  ${what}`);
async function person() {
  const app = initializeApp({ projectId, apiKey }, randomUUID());
  const auth = getAuth(app); const db = getFirestore(app);
  if (local) { connectAuthEmulator(auth, `http://${local}:9199`, { disableWarnings: true }); connectFirestoreEmulator(db, local, 8180); }
  const { user } = await signInAnonymously(auth);
  const sent = []; const cloud = new Cloud({ db, uid: () => auth.currentUser?.uid ?? null, uuid: randomUUID, send: (p) => sent.push(p) });
  let pad = null;
  const call = async (fn, a = {}) => {
    pad = a.p_pad ?? pad;
    if (pad && !['set_profile', 'set_push_token', 'create_pad', 'join_pad', 'my_pads', 'delete_account'].includes(fn)) await cloud.wake(pad).catch(() => { cloud.open = null; });
    return cloud.call(fn, a);
  };
  const p = { id: user.uid, user, app, db, cloud, call, sent }; people.push(p); return p;
}
/** Exactly what the iPhone widget asks for. */
async function widget(token) {
  const r = await fetch(`${rest}${token}?key=${encodeURIComponent(apiKey)}&mask.fieldPaths=json`);
  if (r.status === 404) return null;
  assert.equal(r.status, 200, `the widget address answered ${r.status}`);
  const json = (await r.json()).fields?.json?.stringValue; return json ? JSON.parse(json) : null;
}
const refused = async (p, what) => { try { await p(); } catch (e) { assert.match(e.code ?? '', /permission-denied/, what); return; } assert.fail(`${what}: this should have been refused`); };
const fails = async (p) => { try { await p(); } catch (e) { return e.message; } return 'did not fail'; };

async function run() {
  const [a, b, c] = [await person(), await person(), await person()]; const who = { [a.id]: a, [b.id]: b };
  step('anonymous sign-in');
  const seen = await couple({ A: a.id, B: b.id, call: (u, fn, x) => who[u].call(fn, x), widget });
  assert.ok(seen >= 8); step(`pairing, notes, lists, doodles, pages, daily question, picks, every game, unpair (widget compared ${seen} times)`);

  await a.call('set_push_token', { p_token: 'ExponentPushToken[check-a]' }); await b.call('set_push_token', { p_token: 'ExponentPushToken[check-b]' });
  const pair = async () => { const pad = await a.call('create_pad', { p_tz: 'UTC' }); const { code } = (await a.call('pad_snapshot', { p_pad: pad })).pad; return { pad, r: await b.call('join_pad', { p_code: code }) }; };
  const { pad } = await pair(); b.sent.length = a.sent.length = 0;
  const news = new Promise((yes, no) => { const t = setTimeout(() => no(new Error('no live update within 15 seconds')), 15000); let stop = () => {}; stop = b.cloud.watch(pad, async () => { const s = await b.cloud.call('pad_snapshot', { p_pad: pad }).catch(() => null); if (s?.blocks.some((x) => x.text === 'hello')) { clearTimeout(t); stop(); yes(); } }); });
  await new Promise((r) => setTimeout(r, 1500));
  await a.call('add_block', { p_pad: pad, p_id: randomUUID(), p_kind: 'text', p_text: 'hello' }); await news;
  step('a note reaches the other phone while its app is open');
  assert.deepEqual([a.sent[0].to, a.sent[0].body, JSON.stringify(a.sent).includes('hello')], ['ExponentPushToken[check-b]', 'Ana left something on your pad', false]); step('its alert is addressed to the partner, without the words');

  const photo = randomUUID(); await a.call('add_block', { p_pad: pad, p_id: photo, p_kind: 'photo', p_text: '', p_data: { thumb: 'dGh1bWI=', path: `${pad}/${photo}` }, p_photo: 'A'.repeat(400000) });
  assert.equal((await b.cloud.photo(`${pad}/${photo}`)).length, 400023); step('a full-size photo reaches the partner');
  const later = randomUUID(); await a.call('add_block', { p_pad: pad, p_id: later, p_kind: 'text', p_text: 'for later', p_release_at: new Date(Date.now() + 6000).toISOString() });
  await refused(() => getDoc(doc(b.db, 'pads', pad, 'later', later)), 'a note for later');
  const round = await a.call('open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] }); await a.call('answer_round', { p_round: round, p_value: ['mine'] });
  await refused(() => getDoc(doc(b.db, 'pads', pad, 'sealed', `${round}_${a.id}`)), 'a hidden answer');
  for (const path of [['pads', pad], ['pads', pad, 'photos', photo], ['pads', pad, 'sealed', `${round}_${a.id}`], ['people', a.id]]) await refused(() => getDoc(doc(c.db, ...path)), 'a stranger reading');
  step('strangers see nothing, hidden answers and notes for later stay hidden');
  await new Promise((r) => setTimeout(r, 7000));
  assert.ok((await b.call('pad_snapshot', { p_pad: pad })).blocks.some((x) => x.text === 'for later')); step('the note for later opens at its time');

  const token = (await b.call('pad_snapshot', { p_pad: pad })).widgetToken;
  await a.call('block_partner', { p_pad: pad });
  assert.match(await fails(() => b.call('pad_snapshot', { p_pad: pad })), /not_member/); assert.equal(await widget(token), null);
  const again = await pair(); assert.equal(again.r.ok, false); step('block closes the pad, clears the widget and keeps that person out');
  const own = await c.call('set_profile', { p_name: 'Cy' }).then(() => c.call('create_pad', { p_tz: 'UTC' })); const { code } = (await c.call('pad_snapshot', { p_pad: own })).pad;
  assert.equal((await b.call('join_pad', { p_code: code })).ok, true); await b.call('delete_account');
  assert.match(await fails(() => c.call('pad_snapshot', { p_pad: own })), /not_member/); assert.deepEqual(await b.call('my_pads'), []); step('deleting an account erases its pads for both people');
}
const HELP = [
  [/admin-restricted|operation-not-allowed|configuration-not-found/, 'Anonymous sign-in is off. Firebase, Authentication, Sign-in method, Anonymous, Enable.'],
  [/api-key-not-valid|invalid-api-key/, 'The API key is wrong. Copy apiKey again from Firebase, Project settings, your Web app.'],
  [/not_member|permission-denied|this should have been refused/, 'The security rules look wrong. Paste all of firebase/firestore.rules into Firestore Database, Rules, and Publish.'],
  [/quota|resource-exhausted/, "The free plan's daily limit is used up. Try again after midnight Pacific time."],
  [/network|unavailable|timeout/, 'Firestore did not answer. Check that the (default) database exists in this project, then try again.'],
];
let bad = null;
const slow = new Promise((_, no) => { setTimeout(() => no(new Error('network timeout')), 240000).unref(); });
try { await Promise.race([run(), slow]); } catch (e) { bad = e; }
for (const p of people) { // leave nothing behind, also after a failure
  await Promise.race([p.cloud.call('delete_account', {}).catch(() => {}), new Promise((r) => { setTimeout(r, 15000); })]);
  await deleteUser(p.user).catch(() => console.log('A test account could not be removed. It holds nothing.'));
  await terminate(p.db).catch(() => {}); await deleteApp(p.app).catch(() => {});
}
if (bad) {
  const why = `${bad.code ?? ''} ${bad.message}`.replaceAll(apiKey, '(key)').replaceAll(projectId, '(project)');
  console.error(`\nThe live check FAILED: ${why.slice(0, 400)}\n${HELP.find(([r]) => r.test(why))?.[1] ?? ''}`); process.exit(1);
}
console.log('\nThe real backend works: pairing, sync, reveal, games, widget data, block, unpair and delete.'); process.exit(0);
