// Builds the practice page that runs inside the app (src/page.ts) from the parts in web/.
// The parts are the Fingerwise web app plus Level 3, the song library, the colourful theme and the phone bridge.
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const r = n => fs.readFileSync(path.join(root, "web", n), "utf8");
const swap = (s, a, b) => { if(!s.includes(a)) throw new Error("missing: " + a.slice(0, 60)); return s.split(a).join(b); };

let head = r("head.html");
head = head.replace(/<link rel="manifest"[^>]*>\n/, "").replace(/<link rel="icon"[^>]*>\n/, "").replace(/<link rel="apple-touch-icon"[^>]*>\n/, "")
  .replace(/<meta name="mobile-web-app-capable"[^>]*>\n/, "").replace(/<meta name="claude:viewport-fit-sides"[^>]*>\n/, "")
  .replace(/<link rel="preconnect"[^>]*>\n/, "").replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, "");
head = swap(head, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">');
head = swap(head, "<title>Fingerwise Piano</title>", "<title>Melo Piano</title>");
head = head.replace(/<meta name="description"[^>]*>/, '<meta name="description" content="Learn piano finger by finger.">');

let body = r("body.html");
body = swap(body, "<h1>Fingerwise Piano</h1>", "<h1>Melo Piano</h1>");
body = body.replace(/<svg class="logo"[\s\S]*?<\/svg>/, `<svg class="logo" viewBox="0 0 30 30" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7b5cff"/><stop offset="1" stop-color="#ff4d8d"/></linearGradient></defs><rect x="1" y="1" width="28" height="28" rx="9" fill="url(#lg)"/><rect x="6" y="8" width="3.2" height="14" rx="1.6" fill="#ffad0a"/><rect x="10.2" y="8" width="3.2" height="14" rx="1.6" fill="#00bfa5"/><rect x="14.4" y="8" width="3.2" height="14" rx="1.6" fill="#fff"/><rect x="18.6" y="8" width="3.2" height="14" rx="1.6" fill="#ff9ec4"/><rect x="22.8" y="8" width="3.2" height="14" rx="1.6" fill="#8be37f"/></svg>`);
body = body.replace(/<p class="kb-hint">[\s\S]*?<\/p>/, '<p class="kb-hint">Tap the keys. Turn your phone sideways to see more of the keyboard.</p>');
body = swap(body, '<button class="btn ghost" id="restartBtn" type="button">Restart</button>',
  '<button class="btn ghost" id="restartBtn" type="button">Restart</button>\n      <button class="tipbtn" id="tipBtn" type="button">Tip</button>');
body = swap(body, "Keep your eyes on the screen.", "Keep your eyes on the screen.");

const CONSTS = `<script>
(function(){
"use strict";
const LOW = 36, HIGH = 84;            // C2 .. C6
const NAMES = ["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const FNAME = {1:"thumb",2:"index",3:"middle",4:"ring",5:"pinky"};
const isBlack = m => [1,3,6,8,10].includes(((m%12)+12)%12);
const fc = n => \`var(--f\${n})\`;
// progress is kept by the app (AsyncStorage); the page sees a plain localStorage
const localStorage = (function(){
  const mem = Object.assign({}, (typeof window!=="undefined" && window.__MELO_STORE) || {});
  const send = m => { try{ if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(m)); }catch(e){} };
  return {
    getItem: k => Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null,
    setItem: (k, v) => { mem[k] = String(v); send({type:"set", k, v:String(v)}); },
    removeItem: k => { delete mem[k]; send({type:"remove", k}); }
  };
})();
`;
const css = r("extra.css").replace(/^\n+/, "") + r("app.css") + "\n.line{position:relative}\n";
const page = head + css + "</style>\n" + body.trimEnd() + "\n\n" + CONSTS + r("lessons.js") + r("lessons-more.js") + r("app.js") + r("app-bridge.js") + "})();\n</script>\n\n</body>\n</html>\n";
fs.mkdirSync(path.join(root, "src"), {recursive:true});
fs.writeFileSync(path.join(root, "src", "page.ts"), "// Built by scripts/build-web.mjs from web/. Do not edit by hand.\nexport const PAGE_HTML: string = " + JSON.stringify(page) + ";\n");
fs.mkdirSync(path.join(root, "build"), {recursive:true});
fs.writeFileSync(path.join(root, "build", "page.html"), page);
console.log("built page", page.length, "chars");
