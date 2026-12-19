// Copies the style list into the server, so the server (not the app) decides what the AI is asked.
// Run with: node --experimental-strip-types scripts/sync-server-styles.mjs
import { writeFileSync } from 'node:fs';
const { STYLES } = await import('../src/lib/styles.ts');
const out = Object.fromEntries(STYLES.map(s => [s.id, { group: s.group, prompt: s.prompt }]));
writeFileSync(new URL('../server/netlify/functions/styles.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(`wrote ${STYLES.length} styles`);
