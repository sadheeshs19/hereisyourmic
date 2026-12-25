import {
  Timestamp, arrayUnion, collection, doc, getDoc, getDocFromServer, getDocs, increment, limit, onSnapshot, orderBy, query, runTransaction, serverTimestamp, where,
  type DocumentReference, type Firestore, type Transaction,
} from 'firebase/firestore';
import { Engine, structuredCloneish, type Alert, type PadRow, type RoundRow } from './engine.ts';
import { looksAbusive } from './filter.ts';
import { toWidget, type Block, type Page, type Snapshot } from './rules.ts';

// The live app. Each pad is one document, changed inside a transaction by the same engine as the demo.
// One document keeps the app inside Firebase's free plan: each change costs one read per phone.
// Kept outside it, so that Google's rules can guard them or to keep it small: answers nobody may see yet,
// notes for later, drawings, photos and old pages. See firebase/firestore.rules.

type Body = Omit<PadRow, 'id' | 'code' | 'members' | 'tokens' | 'rev' | 'closed'> & { noteAt?: Record<string, number> };
type PadDoc = {
  members: string[]; names: Record<string, string>; tokens: Record<string, string>; push: Record<string, string | null>; joined: Record<string, number>;
  code: string | null; joinedWith: string | null; rev: number; body: string;
};
export type Push = { to: string; title: string; body: string; sound: 'default'; mutableContent: true; data: { url: string; pad: string } };
export type Deps = { db: Firestore; uid: () => string | null; uuid: () => string; send: (p: Push) => void };

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DAY = 86400000;
const KEEP_ROUNDS = 60;
const KEEP_GAMES = 20;
const MOST = 900_000; // a Firestore document holds 1 MiB
const fail = (why: string): never => { throw new Error(why); };
const bytes = (s: string) => new TextEncoder().encode(s).length;
const codeOf = (e: unknown) => (e as { code?: string })?.code ?? '';
/** Turns Firebase's errors into the short words the app already explains. */
const plainly = (e: unknown): Error => {
  const c = codeOf(e);
  if (/permission-denied|not-found/.test(c)) return new Error('not_member');
  if (/resource-exhausted/.test(c)) return new Error('quota');
  return c ? new Error(`network ${c}`) : (e as Error);
};

export class Cloud {
  private d: Deps;
  private open: { id: string; data: PadDoc } | null = null;
  private staleSince = 0;
  private deaf = false; // the live connection ended, so look again each time
  private profile: { name: string; push: string | null } | null = null;
  /** Drawings, thumbnails, own sealed answers and own notes for later never change, so each is read once. */
  private kept = new Map<string, any>();
  private photos = new Map<string, string>();
  constructor(d: Deps) { this.d = d; }

  private me() { return this.d.uid() ?? fail('signed_out'); }
  private pad(id: string) { return doc(this.d.db, 'pads', id) as DocumentReference<PadDoc>; }
  private child(pad: string, kind: 'media' | 'photos' | 'pages' | 'later' | 'sealed', id: string) { return doc(this.d.db, 'pads', pad, kind, id); }
  private at(kind: 'codes' | 'widgets' | 'people' | 'reports', id: string) { return doc(this.d.db, kind, id); }
  private token() { return (this.d.uuid() + this.d.uuid()).replace(/-/g, ''); }
  private code() {
    // 248 = 8 x 31 keeps the letters evenly spread
    let out = '';
    while (out.length < 6) for (const h of this.d.uuid().slice(0, 8).match(/../g)!) { const n = parseInt(h, 16); if (n < 248 && out.length < 6) out += LETTERS[n % 31]; }
    return out;
  }
  /** Every write is a transaction: with no connection it fails and says so, and is not sent hours later by surprise. */
  private async write<T>(job: (tx: Transaction) => Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_, no) => { timer = setTimeout(() => no(new Error('network timeout')), 20000); });
    try { return await Promise.race([runTransaction(this.d.db, job), late]); } finally { clearTimeout(timer); }
  }

  async call(fn: string, a: any): Promise<any> {
    try {
      switch (fn) {
        case 'set_profile': return await this.setProfile(a.p_name);
        case 'set_push_token': return await this.setPush(a.p_token);
        case 'create_pad': return await this.create(a.p_tz);
        case 'new_code': return await this.newCode(a.p_pad);
        case 'join_pad': return await this.join(a.p_code);
        case 'my_pads': return await this.myPads();
        case 'pad_snapshot': return await this.snapshot(a.p_pad);
        case 'pad_history': return await this.history(a.p_pad, a.p_limit);
        case 'answer_round': return await this.answer(a);
        case 'unpair': return await this.close(a.p_pad);
        case 'block_partner': return await this.block(a.p_pad);
        case 'report': return await this.report(a);
        case 'delete_account': return await this.forgetMe();
        default: return await this.change(a.p_pad ?? this.open?.id ?? fail('not_member'), fn, a);
      }
    } catch (e) { throw plainly(e); }
  }

  // People ------------------------------------------------------------------------------------

  private async who() {
    if (!this.profile) { const p = (await getDoc(this.at('people', this.me()))).data(); this.profile = { name: p?.name ?? '', push: p?.push ?? null }; }
    return this.profile;
  }
  private async mine() {
    const s = await getDocs(query(collection(this.d.db, 'pads'), where('members', 'array-contains', this.me())));
    const me = this.me();
    return s.docs.map((x) => ({ id: x.id, data: x.data() as PadDoc })).sort((x, y) => x.data.joined[me] - y.data.joined[me]);
  }
  private async setMine(change: Partial<{ name: string; push: string | null }>) {
    const next = { ...(await this.who()), ...change };
    const pads = await this.mine();
    const me = this.me();
    await this.write(async (tx) => {
      tx.set(this.at('people', me), next);
      for (const p of pads) tx.update(this.pad(p.id), { [`names.${me}`]: next.name, [`push.${me}`]: next.push, rev: increment(1) });
    });
    this.profile = next;
  }
  private async setProfile(raw: string) {
    const name = raw.trim().slice(0, 40);
    if (looksAbusive(name)) fail('not_allowed');
    if ((await this.who()).name !== name) await this.setMine({ name });
    return null;
  }
  private async setPush(push: string | null) {
    if (push !== null && !/^Expo(nent)?PushToken\[.+\]$/.test(push)) fail('bad_token');
    if ((await this.who()).push !== push) await this.setMine({ push });
    return null;
  }

  // Pairing -----------------------------------------------------------------------------------

  private async withCode<T>(job: (code: string) => Promise<T>): Promise<T> {
    // A code that is already in use is refused by the rules. With 887 million of them, a second try is rare.
    for (let i = 0; ; i++) try { return await job(this.code()); } catch (e) { if (i >= 2 || codeOf(e) !== 'permission-denied') throw e; }
  }
  private invite(tx: Transaction, code: string, pad: string) { tx.set(this.at('codes', code), { pad, owner: this.me(), ends: Timestamp.fromMillis(Date.now() + 7 * DAY) }); }

  private async create(tz: string) {
    const me = this.me(); const { name, push } = await this.who();
    return this.withCode(async (code) => {
      const e = new Engine({ names: { [me]: name }, pads: [], n: 0 }, this.d.uuid);
      const id = e._create_pad(me, { p_tz: tz }); const row = e.s.pads[0]; const token = this.token();
      await this.write(async (tx) => {
        tx.set(this.pad(id), { members: [me], names: { [me]: name }, tokens: { [me]: token }, push: { [me]: push }, joined: { [me]: Date.now() }, code, joinedWith: null, rev: 1, body: this.pack(row, {}) });
        this.invite(tx, code, id);
        tx.set(this.at('widgets', token), { pad: id, json: '' });
      });
      return id;
    });
  }
  private async newCode(pad: string) {
    return this.withCode(async (code) => {
      await this.write(async (tx) => {
        const d = (await tx.get(this.pad(pad))).data() ?? fail('not_member');
        if (d.members.length > 1) fail('pad_full');
        if (d.code) tx.delete(this.at('codes', d.code));
        this.invite(tx, code, pad);
        tx.update(this.pad(pad), { code, rev: increment(1) });
      });
      return code;
    });
  }
  private async join(raw: string) {
    const me = this.me(); const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, ''); const no = (why: string) => ({ ok: false, why });
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return no('bad_code');
    const { name, push } = await this.who();
    const c = (await getDoc(this.at('codes', code))).data();
    if (!c || c.ends.toMillis() <= Date.now()) return no('bad_code');
    if (c.owner === me) return no('own_pad');
    const token = this.token();
    try {
      // The pad cannot be read before joining, so this writes blind and the rules check every part of it.
      await this.write(async (tx) => {
        tx.update(this.pad(c.pad), { members: arrayUnion(me), [`names.${me}`]: name, [`tokens.${me}`]: token, [`push.${me}`]: push, [`joined.${me}`]: Date.now(), code: null, joinedWith: code, rev: increment(1) });
        tx.delete(this.at('codes', code));
        tx.set(this.at('widgets', token), { pad: c.pad, json: '' });
      });
    } catch (e) { if (/permission-denied|not-found/.test(codeOf(e))) return no('bad_code'); throw e; }
    await this.change(c.pad, null, {}, 'joined').catch(() => {}); // tells the partner and fills both widgets
    return { ok: true, pad: c.pad };
  }
  private async myPads() {
    const me = this.me();
    return (await this.mine()).map(({ id, data }) => { const o = data.members.find((m) => m !== me); return { id, partner: o ? data.names[o] : null }; });
  }

  // Between the stored document and the engine ---------------------------------------------------

  private unpack(id: string, d: PadDoc): { row: PadRow; noteAt: Record<string, number> } {
    const { noteAt = {}, ...body } = JSON.parse(d.body) as Body;
    return { noteAt, row: { ...body, id, code: d.code, members: d.members, tokens: d.tokens, rev: d.rev, closed: [] } };
  }
  private pack(row: PadRow, noteAt: Record<string, number>): string {
    const { id: _i, code: _c, members: _m, tokens: _t, rev: _r, closed: _x, ...rest } = row;
    const s = JSON.stringify({ ...rest, noteAt });
    if (bytes(s) > MOST) fail('page_full');
    return s;
  }
  private async once(key: string, ref: DocumentReference, pick: (x: any) => any, read: (r: DocumentReference) => Promise<{ data(): any }> = getDoc) {
    if (!this.kept.has(key)) { const x = (await read(ref)).data(); if (!x) return null; this.kept.set(key, pick(x)); }
    return structuredCloneish(this.kept.get(key));
  }
  private media(pad: string, id: string) { return this.once(`m/${pad}/${id}`, this.child(pad, 'media', id), (x) => JSON.parse(x.json)); }
  private async fillBlock(pad: string, b: Block) { if (b.data?.kept) b.data = { ...(await this.media(pad, b.id)), ...(b.data.path ? { path: b.data.path } : {}) }; }
  /** Notes for later: my own, and any whose time has come. The rest stay sealed. They are read in a
   *  transaction because Firestore's rules know the time there. */
  private async fillLater(row: PadRow) {
    const me = this.me();
    for (const b of row.blocks) if (b.sealed && (b.author === me || Date.parse(b.releaseAt!) <= Date.now())) {
      try {
        const x = await this.once(`l/${row.id}/${b.id}/${b.rev}`, this.child(row.id, 'later', b.id), (y) => JSON.parse(y.json), (r) => runTransaction(this.d.db, (tx) => tx.get(r)));
        if (x) { Object.assign(b, x); delete b.sealed; }
      } catch (e) { if (codeOf(e) !== 'permission-denied') throw e; } // this phone's clock is a little fast
    }
  }
  private async fill(row: PadRow) {
    const me = this.me();
    await this.fillLater(row);
    await Promise.all([
      ...row.blocks.map((b) => this.fillBlock(row.id, b)),
      ...row.games.map(async (g) => { if (g.state.kept) g.state = { ...g.state, ...(await this.media(row.id, g.id)) }; }),
      ...row.rounds.map(async (r) => { if (r.answers[me]?.length === 0) r.answers[me] = (await this.mySealed(row.id, r.id)) ?? []; }),
    ]);
  }
  private mySealed(pad: string, round: string): Promise<string[] | null> { return this.once(`s/${pad}/${round}`, this.child(pad, 'sealed', `${round}_${this.me()}`), (x) => x.value); }

  /** What the last known snapshot already holds need not be read again after a restart. */
  remember(s: Snapshot | null) {
    if (!s) return;
    for (const b of s.blocks) if (b.data && !b.releaseAt && (b.data.strokes || b.data.thumb)) { const { path: _p, ...rest } = b.data; this.kept.set(`m/${s.pad.id}/${b.id}`, rest); }
    for (const g of s.games) if (g.state.strokes) this.kept.set(`m/${s.pad.id}/${g.id}`, { strokes: g.state.strokes });
  }

  // Changing a pad --------------------------------------------------------------------------------

  private async change(pad: string, fn: string | null, a: any, extra?: 'joined' | { round: string; value: string[] }): Promise<any> {
    const me = this.me();
    const done = await this.write(async (tx) => {
      const d = (await tx.get(this.pad(pad))).data() ?? fail('not_member');
      const { row, noteAt } = this.unpack(pad, d);
      const o = d.members.find((m) => m !== me) ?? null;
      const old = new Map(row.blocks.map((b) => [b.id, { ...b }]));
      const oldGames = new Set(row.games.map((g) => g.id));
      const rev = row.rev;
      await this.fillLater(row);
      const e = new Engine({ names: { ...d.names }, pads: [row], n: 0 }, this.d.uuid, Date.parse(row.updatedAt));
      e.release(row);
      const result = fn ? e.call(me, fn, a) : null;
      const alerts: Alert[] = [...e.alerts];
      if (extra === 'joined' && o) { alerts.push({ pad, to: o, kind: 'joined', body: `${d.names[me]} joined your pad`, url: '/main' }); row.rev += 1; }
      if (row.rev === rev) return { result, alerts: [], data: null, push: d.push };

      const drop: DocumentReference[] = []; const put: [DocumentReference, object][] = [];
      if (typeof extra === 'object') {
        // Both in: open the two answers. Only mine: leave a mark that it is there, and nothing else.
        const r = row.rounds.find((x) => x.id === extra.round)!;
        if (o && r.answers[o]) {
          const theirs = await tx.get(this.child(pad, 'sealed', `${r.id}_${o}`));
          r.answers[o] = theirs.data()?.value ?? fail('network sealed'); r.answers[me] = extra.value;
          drop.push(this.child(pad, 'sealed', `${r.id}_${o}`), this.child(pad, 'sealed', `${r.id}_${me}`));
        } else r.answers[me] = [];
      }
      const store = (id: string, x: object) => {
        const json = JSON.stringify(x);
        if (bytes(json) > 300_000) fail('too_big');
        put.push([this.child(pad, 'media', id), { json }]); this.kept.set(`m/${pad}/${id}`, x);
      };
      const slim = (b: Block): Block => {
        const was = old.get(b.id);
        if (b.releaseAt) {
          if (b.sealed) return b;
          const json = JSON.stringify({ text: b.text, data: b.data });
          if (!was || was.rev !== b.rev) put.push([this.child(pad, 'later', b.id), { by: b.author, at: Timestamp.fromMillis(Date.parse(b.releaseAt)), json }]);
          return { ...b, text: '', data: null, sealed: true };
        }
        if (was?.releaseAt) drop.push(this.child(pad, 'later', b.id));
        if (!b.data || b.data.kept) return b;
        const { path, ...rest } = b.data;
        store(b.id, rest);
        return { ...b, data: { kept: true, ...(path ? { path } : {}) } };
      };
      if (fn === 'add_block' && a.p_photo && !old.has(a.p_id)) {
        if (a.p_photo.length > MOST) fail('too_big');
        put.push([this.child(pad, 'photos', a.p_id), { jpeg: a.p_photo }]);
      }
      row.blocks = row.blocks.map(slim);
      for (const p of row.closed) {
        const blocks = JSON.stringify(p.blocks.map(slim));
        put.push([this.child(pad, 'pages', p.id), { closedAt: Timestamp.fromMillis(Date.parse(p.closedAt)), blocks }]);
        row.turned = (row.turned ?? 0) + 1;
      }
      const left = new Set([...row.blocks, ...row.closed.flatMap((p) => p.blocks)].map((b) => b.id));
      for (const b of old.values()) if (!left.has(b.id)) drop.push(...this.partsOf(pad, b));
      row.closed = [];
      for (const g of row.games) if (g.state.strokes && !oldGames.has(g.id)) { store(g.id, { strokes: g.state.strokes }); const { strokes: _s, ...rest } = g.state; g.state = { ...rest, kept: true }; }
      row.games.sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1));
      for (const g of row.games.splice(KEEP_GAMES)) if (g.state.kept) drop.push(this.child(pad, 'media', g.id));
      row.rounds.sort((x, y) => (x.at < y.at ? 1 : -1));
      for (const r of row.rounds.splice(KEEP_ROUNDS)) { this.count(row, r, d.members); drop.push(...this.sealedOf(pad, r)); }

      // At most one alert about notes every 3 minutes. Game moves always go out.
      const out = alerts.filter((x) => {
        if (x.kind !== 'note') return true;
        if (Date.now() - (noteAt[x.to] ?? 0) < 3 * 60000) return false;
        noteAt[x.to] = Date.now(); return true;
      });
      const data: PadDoc = { ...d, rev: row.rev, body: this.pack(row, noteAt) };
      if (o) {
        const s = structuredCloneish(new Engine({ names: d.names, pads: [structuredCloneish(row)], n: 0 }).call(o, 'pad_snapshot', { p_pad: pad })) as Snapshot;
        const art = s.blocks.filter((b) => !b.releaseAt && (b.kind === 'doodle' || b.kind === 'photo')).at(-1);
        if (art) await this.fillBlock(pad, art);
        put.push([this.at('widgets', d.tokens[o]), { pad, json: JSON.stringify(toWidget(s)) }]);
      }
      tx.update(this.pad(pad), { rev: data.rev, body: data.body });
      for (const [ref, x] of put) tx.set(ref, x);
      for (const ref of drop) tx.delete(ref);
      return { result, alerts: out, data, push: d.push };
    });
    if (done.data) this.take(pad, done.data);
    for (const x of done.alerts) {
      const to = done.push[x.to];
      if (to && to !== done.push[me]) this.d.send({ to, title: 'TwoPad', body: x.body, sound: 'default', mutableContent: true, data: { url: x.url, pad } });
    }
    return done.result;
  }
  private partsOf(pad: string, b: Block): DocumentReference[] {
    return [...(b.releaseAt ? [this.child(pad, 'later', b.id)] : []), ...(b.data?.kept ? [this.child(pad, 'media', b.id)] : []), ...(b.data?.path ? [this.child(pad, 'photos', b.id)] : [])];
  }
  private sealedOf(pad: string, r: RoundRow): DocumentReference[] {
    return Object.entries(r.answers).filter(([, v]) => !v.length).map(([u]) => this.child(pad, 'sealed', `${r.id}_${u}`));
  }
  /** Rounds that are too old to keep still count towards the score. */
  private count(row: PadRow, r: RoundRow, [x, y]: string[]) {
    const [m, t] = [r.answers[x], r.answers[y]];
    if (!m?.length || !t?.length) return;
    row.tally ??= { same: 0, total: 0 };
    r.questions.forEach((q, i) => { if (q.startsWith('c:')) { row.tally!.total++; if (m[i] === t[i]) row.tally!.same++; } });
  }

  /** An answer goes into its own sealed document first. The pad then shows only that it is there. */
  private async answer(a: { p_round: string; p_value: string[] }) {
    const pad = this.open?.id ?? fail('not_member'); const me = this.me();
    const { row } = this.unpack(pad, await this.now(pad));
    const r = row.rounds.find((x) => x.id === a.p_round) ?? fail('not_member');
    if (r.answers[me]) return null; // the first answer counts
    new Engine({ names: { ...{ [me]: '' } }, pads: [row], n: 0 }).call(me, 'answer_round', a); // the same checks as the demo
    let value = a.p_value;
    const ref = this.child(pad, 'sealed', `${a.p_round}_${me}`);
    try { await this.write(async (tx) => { tx.set(ref, { round: a.p_round, by: me, value }); }); } catch (e) {
      if (codeOf(e) !== 'permission-denied') throw e;
      value = (await getDoc(ref)).data()?.value ?? fail('not_member'); // sent before, but the connection dropped halfway
    }
    this.kept.set(`s/${pad}/${a.p_round}`, value);
    return this.change(pad, 'answer_round', { ...a, p_value: value }, { round: a.p_round, value });
  }

  // Reading ------------------------------------------------------------------------------------------

  private take(id: string, data: PadDoc) { if (this.open?.id !== id || data.rev >= this.open.data.rev) this.open = { id, data }; }
  private async now(id: string): Promise<PadDoc> {
    if (this.open?.id === id && !this.deaf) return this.open.data;
    const d = (await getDoc(this.pad(id))).data();
    if (!d) return fail('not_member');
    this.open = { id, data: d };
    return d;
  }
  private async snapshot(id: string): Promise<Snapshot> {
    const me = this.me();
    if (this.open?.id === id && this.staleSince && Date.now() - this.staleSince > 15000) fail('network stale');
    let d = await this.now(id);
    let { row } = this.unpack(id, d);
    await this.fill(row);
    if (row.blocks.some((b) => b.releaseAt && !b.sealed && Date.parse(b.releaseAt) <= Date.now())) {
      await this.change(id, null, {});
      d = await this.now(id);
      row = this.unpack(id, d).row;
      await this.fill(row);
    }
    return new Engine({ names: d.names, pads: [row], n: 0 }).call(me, 'pad_snapshot', { p_pad: id });
  }
  private async history(pad: string, n: number): Promise<Page[]> {
    const s = await getDocs(query(collection(this.d.db, 'pads', pad, 'pages'), orderBy('closedAt', 'desc'), limit(Math.max(1, n))));
    return Promise.all(s.docs.map(async (x) => {
      const blocks = JSON.parse(x.data().blocks) as Block[];
      await Promise.all(blocks.map((b) => this.fillBlock(pad, b)));
      return { id: x.id, closedAt: x.data().closedAt.toDate().toISOString(), blocks };
    }));
  }
  /** `path` is "pad/block". */
  async photo(path: string): Promise<string | null> {
    if (!this.photos.has(path)) {
      const [pad, id] = path.split('/');
      const j = (await getDoc(this.child(pad, 'photos', id))).data()?.jpeg;
      if (!j) return null;
      if (this.photos.size > 11) this.photos.delete(this.photos.keys().next().value!);
      this.photos.set(path, `data:image/jpeg;base64,${j}`);
    }
    return this.photos.get(path)!;
  }
  /** Calls back whenever the pad changes, while the app is open. */
  watch(id: string, onChange: () => void, onLost: () => void = () => {}) {
    this.staleSince = 0; this.deaf = false;
    return onSnapshot(this.pad(id), { includeMetadataChanges: true }, (s) => {
      this.staleSince = s.metadata.fromCache ? this.staleSince || Date.now() : 0;
      if (!s.exists()) { if (!s.metadata.fromCache) { this.open = null; onChange(); } return; }
      const was = this.open?.data.rev;
      this.take(id, s.data());
      if (was !== this.open?.data.rev) onChange();
    }, () => { this.open = null; this.deaf = true; onChange(); onLost(); });
  }
  /** After a long time in the background, look once instead of waiting for the connection to wake up. */
  async wake(id: string) {
    const d = (await getDocFromServer(this.pad(id))).data();
    this.staleSince = 0;
    if (d) this.take(id, d); else this.open = null;
  }

  // Safety and leaving ----------------------------------------------------------------------------------

  private async erase(id: string, last?: (tx: Transaction, partner: string | null) => void) {
    const d = (await getDocFromServer(this.pad(id))).data() ?? fail('not_member');
    const { row } = this.unpack(id, d);
    const pages = await getDocs(collection(this.d.db, 'pads', id, 'pages'));
    const parts = [
      ...pages.docs.flatMap((p) => [p.ref as DocumentReference, ...(JSON.parse(p.data().blocks) as Block[]).flatMap((b) => this.partsOf(id, b))]),
      ...row.blocks.flatMap((b) => this.partsOf(id, b)), ...row.rounds.flatMap((r) => this.sealedOf(id, r)),
      ...row.games.filter((g) => g.state.kept).map((g) => this.child(id, 'media', g.id)),
    ];
    // The pad itself goes last, so an interrupted deletion can be tried again.
    for (let i = 0; i < parts.length; i += 200) await this.write(async (tx) => { for (const r of parts.slice(i, i + 200)) tx.delete(r); });
    await this.write(async (tx) => {
      for (const t of Object.values(d.tokens)) tx.delete(this.at('widgets', t));
      if (d.code) tx.delete(this.at('codes', d.code));
      last?.(tx, d.members.find((m) => m !== this.me()) ?? null);
      tx.delete(this.pad(id));
    });
    if (this.open?.id === id) this.open = null;
    for (const k of [...this.kept.keys()]) if (k.split('/')[1] === id) this.kept.delete(k);
    for (const k of [...this.photos.keys()]) if (k.startsWith(`${id}/`)) this.photos.delete(k);
  }
  private async close(id: string) { await this.erase(id); return null; }
  private async block(id: string) {
    const me = this.me(); let who: string | null = null;
    await this.erase(id, (tx, partner) => { who = partner; if (partner) tx.set(doc(this.d.db, 'people', me, 'blocked', partner), { at: serverTimestamp() }); });
    if (who) for (const p of await this.mine()) if (p.data.members.includes(who)) await this.erase(p.id); // every other pad these two share
    return null;
  }
  private async report(a: { p_pad: string; p_block: string | null; p_reason: string; p_details: string }) {
    const me = this.me(); const d = await this.now(a.p_pad); const { row } = this.unpack(a.p_pad, d);
    const b = row.blocks.find((x) => x.id === a.p_block) ?? null;
    if (b) await this.fillBlock(a.p_pad, b).catch(() => {});
    await this.write(async (tx) => {
      tx.set(this.at('reports', this.d.uuid()), { reporter: me, target: d.members.find((m) => m !== me) ?? null, pad: a.p_pad, reason: a.p_reason, details: (a.p_details ?? '').slice(0, 1000), content: b ? JSON.stringify(b) : null, handled: false, at: serverTimestamp() });
    });
    return null;
  }
  private async forgetMe() {
    const me = this.me();
    for (const p of await this.mine()) await this.erase(p.id);
    const list = await getDocs(collection(this.d.db, 'people', me, 'blocked'));
    await this.write(async (tx) => { for (const x of list.docs) tx.delete(x.ref); tx.delete(this.at('people', me)); });
    this.profile = null; this.kept.clear(); this.photos.clear();
    return null;
  }
}
