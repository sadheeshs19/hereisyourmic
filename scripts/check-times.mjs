// Checks the app's own calculation against official published timetables.
// Fixtures: github.com/batoulapps/adhan-js Shared/Times. Usage: node scripts/check-times.mjs [folder]
import { readdirSync, readFileSync } from 'node:fs';
import { dayTimes, nowState, qiblaBearing, clock, ROWS, wall, zoneSupported } from '../src/lib/times.ts';
import { hijriFor, ramadanStatus } from '../src/lib/hijri.ts';
const fail = [];
const ok = (name, cond, got) => { if (!cond) fail.push(`${name}: got ${JSON.stringify(got)}`); };
const dir = process.argv[2] ?? new URL('./fixtures/', import.meta.url).pathname;
const toMin = (s) => { const m = s.trim().match(/(\d+):(\d+)\s*(am|pm)?/i); let h = +m[1]; if (m[3]) h = (h % 12) + (/pm/i.test(m[3]) ? 12 : 0); return h * 60 + +m[2]; };
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const j = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  const place = { name: f, country: null, lat: j.params.latitude, lng: j.params.longitude, tz: j.params.timezone, source: 'city' };
  const calc = { method: j.params.method, asr: /hanafi/i.test(j.params.madhab) ? 'hanafi' : 'standard', offsets: {}, hijriShift: 0 };
  let n = 0, exact = 0, max = 0;
  for (const t of j.times) {
    const [y, m, d] = t.date.split('-').map(Number);
    const got = dayTimes(place, calc, { y, m, d });
    for (const r of ROWS) {
      if (!t[r]) continue;
      const w = wall(got[r], place.tz);
      let diff = Math.abs(w.h * 60 + w.min - toMin(t[r]));
      diff = Math.min(diff, 1440 - diff);
      n++; if (diff === 0) exact++; max = Math.max(max, diff);
    }
  }
  console.log(f.replace('.json', '').padEnd(32), `${n} times, ${((exact / n) * 100).toFixed(1)}% to the minute, worst ${max} min`);
  ok(f, max <= 2, max);
}
// Qibla, published bearings (degrees from true north)
for (const [n, la, ln, want] of [['New York', 40.7128, -74.0059, 58.48], ['London', 51.5074, -0.1278, 118.99], ['Jakarta', -6.182339, 106.842871, 295.14]]) {
  const got = qiblaBearing(la, ln); ok(`qibla ${n}`, Math.abs(got - want) < 0.05, got);
}
ok('ramadan 1448', JSON.stringify(ramadanStatus({ y: 2026, m: 12, d: 24 })) === JSON.stringify({ kind: 'before', days: 46, start: { y: 2027, m: 2, d: 8 }, year: 1448 }), ramadanStatus({ y: 2026, m: 12, d: 24 }));
ok('ramadan day 1', ramadanStatus({ y: 2027, m: 2, d: 8 })?.day === 1, ramadanStatus({ y: 2027, m: 2, d: 8 }));
ok('ramadan shifted', ramadanStatus({ y: 2027, m: 2, d: 8 }, -1)?.days === 1, ramadanStatus({ y: 2027, m: 2, d: 8 }, -1));
ok('eid', hijriFor({ y: 2027, m: 3, d: 9 })?.m === 10, hijriFor({ y: 2027, m: 3, d: 9 }));
// Every city: valid zone, and a next prayer in the future, in both solstices
const c = JSON.parse(readFileSync(new URL('../src/data/cities.json', import.meta.url), 'utf8'));
let bad = 0;
for (const [name, , , co, lat, lng, z] of c.rows) {
  const place = { name, country: c.countries[co][0], lat, lng, tz: c.zones[z], source: 'city' };
  if (!zoneSupported(place.tz)) { bad++; console.log('zone', place.tz); continue; }
  for (const iso of ['2026-06-21T03:10:00Z', '2026-12-21T19:40:00Z']) {
    const at = new Date(iso);
    const s = nowState(place, { method: 'MuslimWorldLeague', asr: 'standard', offsets: {}, hijriShift: 0 }, at);
    if (!(s.nextAt > at) || s.nextAt - at > 86400000 || ROWS.some((r) => isNaN(s.today[r]))) { bad++; if (bad < 8) console.log('bad', name, lat, iso, s.next, String(s.nextAt)); }
  }
}
ok('cities', bad === 0, bad);
ok('12h clock', clock(new Date('2026-12-24T00:05:00Z'), 'Europe/London', false) === '12:05 AM', clock(new Date('2026-12-24T00:05:00Z'), 'Europe/London', false));
// Prices must only ever come from the App Store, never from the app or its web pages.
const root = new URL('../', import.meta.url).pathname;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
for (const f of [...walk(`${root}src`), ...walk(`${root}site`), `${root}App.tsx`].filter((x) => /\.(tsx?|html)$/.test(x)))
  ok(`typed-in price in ${f.replace(root, '')}`, !/[$£€₹]\s?\d|\b\d+\.99\b/.test(readFileSync(f, 'utf8')), 'price');
console.log(fail.length ? `FAILED\n${fail.join('\n')}` : `All checks passed (${c.rows.length} cities)`);
process.exit(fail.length ? 1 : 0);
