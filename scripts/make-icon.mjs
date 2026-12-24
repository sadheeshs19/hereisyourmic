// Draws the app icon and splash picture. Run by hand where Playwright is available: node scripts/make-icon.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
// One heart on a notepad, written by two people: each draws half, in their own ink.
const pad = (s, bg) => `<body style="margin:0;background:${bg}"><svg width="1024" height="1024" viewBox="0 0 1024 1024" style="display:block">
<g transform="translate(512 512) rotate(-5) scale(${s}) translate(-512 -512)">
<rect x="196" y="164" width="632" height="716" rx="34" fill="#fff"/>
<path d="M230 164H794A34 34 0 0 1 828 198V300H196V198A34 34 0 0 1 230 164Z" fill="#A3174F"/>
<path d="M336 232H446M578 232H688" stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".7"/>
<path d="M196 420H828M196 540H828M196 660H828M196 780H828" stroke="#F6DCE3" stroke-width="9"/>
<path d="M512 468C470 384 322 392 318 516C315 620 438 706 520 792" fill="none" stroke="#A3174F" stroke-width="54" stroke-linecap="round"/>
<path d="M512 468C556 378 706 396 706 520C706 622 592 704 520 792" fill="none" stroke="#0F5E73" stroke-width="54" stroke-linecap="round"/>
</g></svg></body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
await p.setContent(pad(1.08, '#F6CCD6')); await p.screenshot({ path: 'assets/icon.png' });
await p.setContent(pad(1.2, 'transparent')); await p.screenshot({ path: 'assets/splash-icon.png', omitBackground: true });
await b.close();
