// node store/check.mjs : App Store length limits for the texts in ASC-es-MX.md
import fs from 'node:fs';
const t = fs.readFileSync(new URL('ASC-es-MX.md', import.meta.url), 'utf8');
let bad = 0;
for (const [, name, max, text] of t.matchAll(/<!--(\w+):(\d+)-->\n```\n([\s\S]*?)\n```/g)) {
  const n = [...text].length;
  if (n > +max) bad++;
  console.log(`${n > +max ? 'TOO LONG' : 'ok'}  ${name}: ${n}/${max}`);
}
process.exit(bad ? 1 : 0);
