// Renders Matlet's App Store screenshots from the app's own web build.
// usage: node store/render.mjs <web-export-dir>   (writes store/out/*.png)
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2] || 'dist');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, 'out');
const RAW = path.join(HERE, 'raw');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(8123);
const BASE = 'http://127.0.0.1:8123';

// A sample user a few days into the plan. Dates are worked out in the page so they match its clock.
const seed = (pro, withLog, t) => `
  (function(){
    function k(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
    var log={}; var now=new Date(${t});
    ${withLog ? "[1,2,3,4,6,7,8,10,11].forEach(function(n){var d=new Date(now);d.setDate(d.getDate()-n);log[k(d)]={minutes:10+(n%3)*5,sessions:1}});" : ''}
    localStorage.setItem('matlet.state.v1', JSON.stringify({onboarded:true,
      profile:{goal:'core',minutes:10,slot:'morning',level:1,avoid:['knees']},
      log:log, planDone:${withLog ? '[1,2,3,4,5]' : '[]'}, voice:true, reminder:{hour:6,minute:30}}));
    ${pro ? "localStorage.setItem('matlet.testPro','1');" : "localStorage.removeItem('matlet.testPro');"}
  })();`;

// Thursday morning, so the week strip has a few days ticked and the greeting reads well.
const CLOCK = new Date('2027-01-14T07:30:00-05:00');

const SHOTS = [
  { name: '1-today', url: '/', pro: true, log: true, bar: 'light',
    h: 'Pilates that fits<br>a <em>busy day</em>', p: 'Ten quiet minutes at home.<br>No gym, no equipment.' },
  { name: '2-player', url: '/player?key=plan-6', pro: true, log: true, bar: 'dark', wait: 12500, clock: false,
    h: 'Follow along,<br><em>move by move</em>', p: 'A moving guide and a calm voice<br>show you every step.' },
  { name: '3-plan', url: '/plan', pro: true, log: true, bar: 'light',
    h: 'Your own<br><em>28-day plan</em>', p: 'Built around your goal,<br>your time and your level.' },
  { name: '4-session', url: '/session?key=plan-6', pro: true, log: true, bar: 'light',
    h: 'Wall Pilates,<br><em>right at home</em>', p: 'Core, glutes, posture and stretch days,<br>5 to 20 minutes each.' },
  { name: '5-moves', url: '/moves', pro: true, log: true, bar: 'light',
    h: '25 moves,<br><em>clearly shown</em>', p: 'Easier options when your knees,<br>back or wrists need it.' },
  { name: '6-progress', url: '/me', pro: true, log: true, bar: 'light',
    h: 'Watch your<br><em>streak</em> grow', p: 'Every session counts toward<br>a stronger, calmer you.' },
  { name: 'paywall', url: '/paywall?from=onboarding', pro: false, log: false, bar: 'light', review: true },
];

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });

for (const s of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: 440, height: 902 }, deviceScaleFactor: 3, timezoneId: 'America/New_York', locale: 'en-US' });
  await ctx.addInitScript(seed(s.pro, s.log, CLOCK.getTime()));
  const page = await ctx.newPage();
  if (s.clock !== false) await page.clock.setFixedTime(CLOCK);
  page.on('pageerror', e => console.log(s.name, 'page error:', e.message));
  await page.goto(BASE + s.url);
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.fonts.ready);
  if (s.wait) await page.waitForTimeout(s.wait);
  if (s.review) {
    // Show the paywall as it reads on an iPhone: the web build prints the Android fine print and a test-build line.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('div')) {
        if (el.childElementCount) continue;
        const t = el.textContent || '';
        if (t.startsWith('Test build:')) el.remove();
        else if (t.includes('Google Play subscriptions')) el.textContent = 'Payment is charged to your Apple ID. The subscription renews automatically unless you cancel at least 24 hours before the end of the period, in your App Store account settings.';
      }
    });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: path.join(RAW, s.name + '.png') });
  await ctx.close();
  console.log('captured', s.name);
}

// Put each capture in a phone frame with a headline, at 1320 x 2868 (6.9-inch iPhone).
const fontDir = path.resolve(HERE, '../node_modules/@expo-google-fonts');
const font = (fam, file) => `url(file://${fontDir}/${fam}/${file})`;
const css = `
@font-face{font-family:Fr;src:${font('fraunces', '600SemiBold/Fraunces_600SemiBold.ttf')}}
@font-face{font-family:FrI;src:${font('fraunces', '500Medium_Italic/Fraunces_500Medium_Italic.ttf')}}
@font-face{font-family:In;src:${font('inter', '400Regular/Inter_400Regular.ttf')};font-weight:400}
@font-face{font-family:In;src:${font('inter', '600SemiBold/Inter_600SemiBold.ttf')};font-weight:600}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1320px;height:2868px;overflow:hidden}
.slide{width:1320px;height:2868px;position:relative;overflow:hidden;background:radial-gradient(110% 55% at 50% 0%,#F6DED3 0%,#FAF4EC 60%,#F3E7DB 100%)}
.head{position:absolute;top:200px;left:90px;right:90px;text-align:center}
h1{font-family:Fr;color:#2B1D17;font-size:124px;line-height:1.05;letter-spacing:-2.5px;font-weight:400}
h1 em{font-family:FrI;font-style:normal;color:#C0674A}
.head p{font-family:In;color:#7A6359;font-size:48px;line-height:1.36;margin-top:40px}
.phone{position:absolute;left:50%;top:800px;width:1012px;height:2190px;margin-left:-506px;border-radius:150px;background:#1B1411;padding:26px;box-shadow:0 0 0 5px #3A2E29,0 70px 160px rgba(110,60,40,.28)}
.screen{width:960px;height:2086px;border-radius:126px;overflow:hidden;position:relative}
.full{width:1320px;height:2868px;position:relative;overflow:hidden}
.ui{width:440px;height:956px;transform-origin:0 0;position:absolute;top:0;left:0}
.bar{height:54px;position:relative;font-family:In;font-weight:600;font-size:17px}
.bar .t{position:absolute;left:44px;top:18px}
.bar .ic{position:absolute;right:30px;top:20px;display:flex;gap:6px;align-items:center}
.island{position:absolute;top:11px;left:50%;margin-left:-62px;width:124px;height:36px;border-radius:20px;background:#000}
.ui img{display:block;width:440px;height:902px}
.home{position:absolute;bottom:8px;left:50%;margin-left:-70px;width:140px;height:5px;border-radius:3px}
`;
const icons = c => `<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="${c}"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="${c}"/><rect x="10" y="3" width="3" height="9" rx="1" fill="${c}"/><rect x="15" y="0" width="3" height="12" rx="1" fill="${c}"/></svg>
<svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.4 1.4a7.6 7.6 0 0 0-10.8 0z" fill="${c}"/></svg>
<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="${c}" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="${c}"/><rect x="25" y="4.5" width="1.6" height="4" rx=".8" fill="${c}" opacity=".5"/></svg>`;
const ui = (s, scale) => {
  const dark = s.bar === 'dark';
  const fg = dark ? '#FAF4EC' : '#2B1D17';
  const bg = dark ? '#2B1D17' : '#FAF4EC';
  const img = 'data:image/png;base64,' + fs.readFileSync(path.join(RAW, s.name + '.png')).toString('base64');
  return `<div class="ui" style="transform:scale(${scale});background:${bg};color:${fg}">
    <div class="bar"><span class="t">7:30</span><div class="island"></div><div class="ic">${icons(fg)}</div></div>
    <img src="${img}"><div class="home" style="background:${fg};opacity:.85"></div></div>`;
};

const page = await browser.newPage({ viewport: { width: 1320, height: 2868 } });
for (const s of SHOTS) {
  const body = s.review
    ? `<div class="full">${ui(s, 3)}</div>`
    : `<div class="slide"><div class="head"><h1>${s.h}</h1><p>${s.p}</p></div>
       <div class="phone"><div class="screen">${ui(s, 960 / 440)}</div></div></div>`;
  const file = path.join(HERE, '_frame.html');
  fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
  await page.goto('file://' + file);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `matlet-${s.name}.png`) });
  console.log('framed', s.name);
}
fs.rmSync(path.join(HERE, '_frame.html'));
await browser.close();
server.close();
