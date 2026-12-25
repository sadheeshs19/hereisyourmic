// People on the real cloud code and the real security rules, against Google's Firestore emulator.
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { doc, getDoc } from 'firebase/firestore';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Cloud } from '../src/lib/cloud.ts';

export const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST ?? '').split(':');
export const env = async (projectId) => initializeTestEnvironment({ projectId, firestore: { host: HOST, port: Number(PORT), rules: readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8') } });
export function person(e, id, sent = []) {
  const db = e.authenticatedContext(id).firestore();
  const cloud = new Cloud({ db, uid: () => id, uuid: randomUUID, send: (p) => sent.push(p) });
  let pad = null;
  const call = async (fn, a = {}) => {
    pad = a.p_pad ?? pad;
    // The app keeps the pad fresh with a listener. Here it is looked up before each step.
    if (pad && !['set_profile', 'set_push_token', 'create_pad', 'join_pad', 'my_pads', 'delete_account'].includes(fn)) await cloud.wake(pad).catch(() => { cloud.open = null; });
    return cloud.call(fn, a);
  };
  return { id, db, cloud, call, sent };
}
export async function readWidget(e, token) {
  const x = (await getDoc(doc(e.unauthenticatedContext().firestore(), 'widgets', token))).data();
  return x?.json ? JSON.parse(x.json) : null;
}
export const fails = async (p) => { try { await p(); } catch (e) { return `${e.code ?? ''} ${e.message}`; } return 'did not fail'; };
