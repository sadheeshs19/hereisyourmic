// Checks that need no phone: every verse reference exists, text is readable in every theme,
// and no price from an old version is left in the code. Run with: npm run verify
import { readFileSync, readdirSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad++; console.error(`FAIL ${msg}`); } };

const ar = JSON.parse(read('src/data/ar.json')).verses;
const en = JSON.parse(read('src/data/en.json')).verses;
check(ar.flat().length === 6236 && en.flat().length === 6236, 'both texts have 6,236 verses');
let refs = 0;
for (const m of read('src/data/content.ts').matchAll(/\{ s: (\d+), from: (\d+)(?:, to: (\d+))? \}/g)) {
  const [s, a, b] = [Number(m[1]), Number(m[2]), Number(m[3] ?? m[2])];
  refs++;
  check(b >= a && ar[s - 1]?.[b - 1] && en[s - 1]?.[b - 1], `verse ${s}:${a}-${b} exists`);
}

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const theme = read('src/theme.ts');
for (const line of theme.split('\n').filter((l) => l.includes("{ id: '"))) {
  const t = Object.fromEntries([...line.matchAll(/(\w+): '(#[0-9A-F]{6})'/gi)].map((m) => [m[1], m[2]]));
  const id = line.match(/id: '(\w+)'/)[1];
  for (const fg of ['ink', 'soft', 'faint', 'goldInk', 'accent']) for (const bg of ['paper', 'card', 'wash']) {
    const r = ratio(t[fg], t[bg]);
    check(r >= 4.5, `${id}: ${fg} on ${bg} is ${r.toFixed(2)}, needs 4.5`);
  }
  check(ratio(t.accentInk, t.accent) >= 4.5, `${id}: accentInk on accent`);
}
for (const f of readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
  const s = read(`src/${f}`);
  for (const old of ['29.99', '3.99', '0.58', '3-day', '3 days free']) check(!s.replaceAll('39.99', '').includes(old), `${f} still has "${old}"`);
}
if (bad) process.exit(1);
console.log(`OK: ${refs} verse references, 4 themes, no old prices.`);
