// Downloads the Pickthall English translation (1930, public domain) and writes
// src/data/en.generated.json as an array of 114 arrays of verse strings.
// Runs after `npm install` (on a PC, EAS or CI). It never fails the install:
// if every source is unreachable it writes an empty file and the app shows
// the Arabic only, with a short note.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src/data/en.generated.json');
const surahs = JSON.parse(readFileSync(join(root, 'src/data/surahs.json'), 'utf8'));
const TOTAL = 6236;

function shape(flat) {
  const res = [];
  let i = 0;
  for (const s of surahs) {
    res.push(flat.slice(i, i + s.ayas));
    i += s.ayas;
  }
  return res;
}

function valid(flat) {
  return flat.length === TOTAL && /in the name of allah/i.test(flat[0]) && flat.every((v) => typeof v === 'string' && v.trim().length > 0);
}

async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ayelle-build' } });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.text();
}

const sources = [
  // Tanzil, "sura|aya|text" lines.
  async () => {
    const txt = await get('https://tanzil.net/trans/?transID=en.pickthall&type=txt-2');
    const flat = [];
    for (const line of txt.split(/\r?\n/)) {
      const m = line.match(/^(\d+)\|(\d+)\|(.*)$/);
      if (m) flat.push(m[3].trim());
    }
    return flat;
  },
  // Tanzil, one verse per line, notes at the end start with '#'.
  async () => {
    const txt = await get('https://tanzil.net/trans/en.pickthall');
    return txt
      .split(/\r?\n/)
      .filter((l) => l.trim() && !l.startsWith('#'))
      .slice(0, TOTAL)
      .map((l) => l.trim());
  },
  // Al Quran Cloud API (same Tanzil text).
  async () => {
    const j = JSON.parse(await get('https://api.alquran.cloud/v1/quran/en.pickthall'));
    return j.data.surahs.flatMap((s) => s.ayahs.map((a) => String(a.text).trim()));
  },
];

async function main() {
  if (existsSync(out)) {
    try {
      const cur = JSON.parse(readFileSync(out, 'utf8'));
      if (Array.isArray(cur.verses) && cur.verses.flat().length === TOTAL) {
        console.log('[ayelle] English translation already present.');
        return;
      }
    } catch {}
  }
  for (const src of sources) {
    try {
      const flat = await src();
      if (valid(flat)) {
        writeFileSync(out, JSON.stringify({ name: 'Marmaduke Pickthall (1930)', verses: shape(flat) }));
        console.log('[ayelle] English translation (Pickthall) saved.');
        return;
      }
      console.log(`[ayelle] Source gave ${flat.length} verses; trying the next one.`);
    } catch (e) {
      console.log(`[ayelle] ${e.message}; trying the next source.`);
    }
  }
  writeFileSync(out, JSON.stringify({ name: '', verses: [] }));
  console.log('[ayelle] Could not download the English translation. The app will show Arabic only. Run `node scripts/fetch-translation.mjs` again when online.');
}

main().catch(() => {
  if (!existsSync(out)) writeFileSync(out, JSON.stringify({ name: '', verses: [] }));
});
