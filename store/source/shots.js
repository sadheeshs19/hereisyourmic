// Captures the app's own screens and frames them for the App Store (1320x2868). See README.md.
// node shots.js <webout> <readex-pro font folder> <output folder>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , ROOT, FONTS, OUT] = process.argv;
const srv = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) p = ROOT + '/index.html';
  r.setHeader('content-type', { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' }[path.extname(p)] || 'application/octet-stream');
  fs.createReadStream(p).pipe(r);
});
const HALF = 'Nein, das darf ich nicht. Ich darf nur mit Einwilligung in die Tasche schauen.';
const best = Object.fromEntries(['tasche', 'rechte', 'haus', 'notwehr', 'festnahme', 'deesk'].map(id => [id, 0.75]));
const T = {
  de: { full: 'In der Vollversion',
    h: { 1: 'Der Prüfer fragt.|Du antwortest laut.', 2: 'Sieh sofort,|was noch fehlt.', 3: 'Mit Hilfe in|deiner Sprache.', 4: '15 Minuten|wie in der Prüfung.', 5: 'Alle neun|Sachgebiete.', 6: 'Weißt du,|wo du stehst?' } },
  en: { full: 'In the full version',
    h: { 1: 'The examiner asks.|You answer out loud.', 2: 'See right away|what was missing.', 3: 'With help in|your language.', 4: '15 minutes,|like the exam.', 5: 'All nine|exam topics.', 6: 'Know where|you stand.' } },
};
const b64 = f => fs.readFileSync(path.join(FONTS, f)).toString('base64');
const css = ['500Medium/ReadexPro_500Medium', '700Bold/ReadexPro_700Bold'].map((f, i) => `@font-face{font-family:F${i};src:url(data:font/ttf;base64,${b64(f + '.ttf')})}`).join('');
srv.listen(0, async () => {
  const url = `http://localhost:${srv.address().port}`, b = await chromium.launch();
  const grab = async ({ lang, pro, go, act, data }) => {
    const c = await b.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await c.clock.install({ time: new Date('2027-01-12T09:41:00') });
    await c.addInitScript(([l, pro, data]) => {
      let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; // the same mock exam every time
      if (sessionStorage.x) return; sessionStorage.x = 1; if (pro) localStorage.setItem('mockPro', '1');
      localStorage.setItem('sprechprobe.v1', JSON.stringify({ onboarded: true, lang: l, exam: '2027-01-26', best: {}, last: null, mocks: [], ai: false, ...data }));
    }, [lang, pro, data]);
    const p = await c.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', go, e.message.slice(0, 200)));
    if (go.includes('mode=mock')) { await p.goto(url + '/'); await p.waitForTimeout(1200); await p.locator('[role=button]').nth(1).click(); } else await p.goto(url + go);
    await p.waitForTimeout(1500); if (act) await act(p); await p.waitForTimeout(700);
    const png = await p.screenshot(); await c.close(); return png.toString('base64');
  };
  const frame = async (file, img, head, tag, light) => {
    const [a, z] = head.split('|'), p = await b.newPage({ viewport: { width: 1320, height: 2868 } }), k = 1060 / 440, ink = light ? '#fff' : '#2B0B14';
    await p.setContent(`<style>${css}*{box-sizing:border-box}body{margin:0;width:1320px;height:2868px;overflow:hidden;background:#761631;text-align:center;color:#fff}</style>
<div style="font:104px/1.22 F1;margin-top:130px;letter-spacing:-1px">${a}<br><span style="color:#FFD166">${z}</span></div>
<div style="height:70px;margin-top:22px;font:40px/70px F0;color:#FFE3DF">${tag || ''}</div>
<div style="position:absolute;left:112px;top:560px;width:1096px;border:18px solid #1D0A10;border-radius:150px;overflow:hidden;background:#1D0A10"><div style="position:relative;border-radius:132px;overflow:hidden"><img style="display:block;width:1060px" src="data:image/png;base64,${img}">
<span style="position:absolute;left:${50 * k}px;top:${20 * k}px;font:${16 * k}px F0;color:${ink}">9:41</span><i style="position:absolute;left:50%;top:${12 * k}px;width:${120 * k}px;height:${34 * k}px;margin-left:${-60 * k}px;background:#000;border-radius:99px"></i>
<i style="position:absolute;right:${44 * k}px;top:${24 * k}px;width:${26 * k}px;height:${12 * k}px;border-radius:9px;background:${ink}"></i></div></div>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    fs.mkdirSync(path.dirname(file), { recursive: true }); await p.screenshot({ path: file }); await p.close(); console.log(file);
  };
  const answer = async p => { await p.locator('textarea').fill(HALF); await p.locator('[role=button]').nth(-2).click(); };
  // A plausible practice result: covered key points of the five free questions.
  const Y = true, N = false, RESULT = [['tasche', [Y, Y, Y, N]], ['haus', [Y, N, Y, Y]], ['notwehr', [N, Y, Y, N]], ['festnahme', [Y, N, Y, Y]], ['deesk', [Y, Y, Y, N]]];
  await Promise.all(['de', 'en'].map(async l => {
    const dir = path.join(OUT, l === 'de' ? 'de-DE' : 'en-US'), t = T[l];
    const go = async (n, name, o, tag, light) => frame(`${dir}/${n}-${name}-1320x2868.png`, await grab({ lang: l, ...o }), t.h[n], tag, light);
    await Promise.all([
    go(1, 'question', { go: '/session?mode=free' }),
    go(2, 'feedback', { go: '/session?mode=free', act: answer }),
    go(3, 'language-help', { lang: 'ar', go: '/session?mode=free' }),
    go(4, 'mock-oral', { go: 'mode=mock', pro: true, data: { best }, act: async p => { await p.clock.fastForward(140000); await p.waitForTimeout(1300); } }, t.full),
    go(5, 'topics', { go: '/', pro: true, data: { best }, act: p => p.getByText(l === 'de' ? 'Nach Thema üben' : 'Practise by topic').evaluate(e => { let n = e; while (n && !(n.scrollHeight > n.clientHeight + 40 && getComputedStyle(n).overflowY !== 'visible')) n = n.parentElement; n.scrollTop += e.getBoundingClientRect().top - 66; }) }, t.full, true),
    go(6, 'result', { go: '/result', data: { best, last: (ids => { const answers = ids.map(([id, h]) => ({ id, text: '…', hits: h })); const all = answers.flatMap(a => a.hits); return { at: 0, mode: 'free', pct: Math.round((all.filter(Boolean).length / all.length) * 100), answers }; })(RESULT) } }, '', true),
    ]);
    fs.mkdirSync(`${OUT}/in-app-purchase`, { recursive: true });
    fs.writeFileSync(`${OUT}/in-app-purchase/paywall-${l}-1320x2868.png`, Buffer.from(await grab({ lang: l, go: '/paywall' }), 'base64'));
  }));
  await b.close(); process.exit();
});
