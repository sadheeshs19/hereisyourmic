// Run: node scripts/check-questions.mjs
// Checks the bank and writes server/questions.json for the AI scorer.
import { writeFileSync } from 'node:fs';
import { QUESTIONS, TOPICS, MAIN, FREE, check, mockExam, byId } from '../src/lib/questions.ts';
let bad = 0;
const fail = m => { bad++; console.log('PROBLEM', m); };
const ids = new Set();
for (const q of QUESTIONS) {
  if (ids.has(q.id)) fail('duplicate ' + q.id); ids.add(q.id);
  check(q, q.m).forEach((ok, i) => ok || fail(`${q.id}: model answer misses "${q.p[i][0]}"`));
  if (check(q, 'Das weiß ich leider wirklich gar').some(Boolean)) fail(q.id + ': matches a blank answer');
  if (q.after && !QUESTIONS.some(x => x.id === q.after)) fail(q.id + ': parent missing');
  for (const s of [q.q, q.en, q.ar, q.tr, q.m, ...q.p.flatMap(p => [p[0], p[2], p[3], p[4]])]) if (!s?.trim()) fail(q.id + ': empty text');
  for (const s of [q.ar, ...q.p.map(p => p[3])]) if (!/[\u0600-\u06ff]/.test(s)) fail(q.id + ': Arabic missing');
}
for (const t of TOPICS) if (MAIN.filter(q => q.t === t.id).length < 3) fail('topic too small ' + t.id);
for (let i = 0; i < 500; i++) { const m = mockExam(); if (new Set(m).size !== m.length || m.length < 7 || m.some(x => !byId(x))) fail('mock ' + m); }
writeFileSync(new URL('../server/questions.json', import.meta.url), JSON.stringify(Object.fromEntries(QUESTIONS.map(q => [q.id, { q: q.q, m: q.m, p: q.p.map(p => p[0]) }])), null, 1));
console.log(`${MAIN.length} questions, ${QUESTIONS.length - MAIN.length} follow-ups, ${FREE.length} free, ${bad} problems`);
process.exit(bad ? 1 : 0);
