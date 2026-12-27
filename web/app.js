
// ---------- storage (best effort) ----------
const store = {
  get(k,d){ try{ const v = localStorage.getItem("fwp:"+k); return v==null? d : JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem("fwp:"+k, JSON.stringify(v)); }catch(e){} }
};
let best = store.get("best", {});
let soundOn = store.get("sound", true);
let anyOct = store.get("anyOct2", false);
let songs = store.get("songs", []);
// practice speed, per lesson: starts slow, tap + to go up a step towards the real tempo
const SPEEDS = [40,50,60,70,80,90,100], SPEED_START = 60;
let speeds = store.get("speeds", {}); if(!speeds || typeof speeds!=="object") speeds = {};
// rhythm lessons: "learn" (at your own pace, the default) or "clicks" (in time, starting when you play)
let tmodes = store.get("tmodes", {}); if(!tmodes || typeof tmodes!=="object") tmodes = {};
let played = store.get("played", {}); if(!played || typeof played!=="object") played = {};
const clicksMode = () => !!(L && L.timed && tmodes[L.id]==="clicks");
if(!Array.isArray(songs)) songs = [];
// songs added before Dec 2026 got a wrong 30-beat tempo on every part, which made them crawl
songs.forEach(p=>(p.parts||[]).forEach(x=>{ if(+x.tempo===30) delete x.tempo; }));

const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const richText = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

// songs added from a link become lessons under "My songs"
function songLessons(){
  const out = [];
  songs.forEach(p=>{
    (p.parts||[]).forEach((part,i)=>{
      try{
        const steps = seq(part.hand==="L"?"L":"R", part.seq);
        if(!steps.length) return;
        out.push({id:`song:${p.id}:${i}`, level:"My songs", group:p.title, songId:p.id, groupNote:p.note||"",
          title:part.title||`Part ${i+1}`, sub:part.sub||"", tip:richText(part.tip||""), steps,
          tempo:+part.tempo||+p.tempo||72, meter:+part.meter||+p.meter||4, timed:!!part.timed, beatsListen:true});
      }catch(e){ /* skip a broken part */ }
    });
  });
  return out;
}
let LESSONS = [];
function buildLessons(){ LESSONS = [...addChecks(BASE_LESSONS), ...songLessons(), FREE]; }
buildLessons();

// ---------- DOM ----------
const $ = id => document.getElementById(id);
const home=$("home"), stage=$("stage"), guide=$("guide"), kb=$("kb"), lineEl=$("line"), handsSvg=$("hands"), caption=$("caption");

$("legend").innerHTML = [1,2,3,4,5].map(n=>`<span style="--fc:${fc(n)}"><i></i>${n} ${FNAME[n]}</span>`).join("");

function starStr(n){ let s=""; for(let i=1;i<=3;i++) s += i<=n ? "★" : '<span class="off">★</span>'; return s; }
function nextUp(){ return LESSONS.find(l=>l.id!=="free" && !best[l.id]); }
let armedRemove = null;
function renderHome(){
  let i = 0, html = "", lastLevel = null;
  const groups = [];
  LESSONS.forEach(l=>{ let g = groups.find(x=>x.level===l.level && x.name===l.group); if(!g){ g={level:l.level, name:l.group, items:[], songId:l.songId, note:l.groupNote}; groups.push(g); } g.items.push(l); });
  groups.forEach(g=>{
    if(g.level!==lastLevel){
      lastLevel = g.level;
      if(g.level!=="Free play") html += `<h2 class="level-h">${esc(g.level)}</h2>` + (LEVEL_INFO[g.level] ? `<p class="level-p">${LEVEL_INFO[g.level]}</p>` : "");
    }
    const cards = g.items.map(l=>{
      const b = best[l.id];
      let label = "", mark = "";
      if(l.guide){ label = "Read first"; mark = b ? `<span class="tick">✓ Read</span>` : ""; }
      else if(l.check){ label = "Check"; mark = `<span class="stars">${starStr(b? b.stars:0)}</span>`; }
      else if(l.song){ label = "Song"; mark = `<span class="stars">${starStr(b? b.stars:0)}</span>`; }
      else if(l.id!=="free"){ i++; label = "Lesson "+i; mark = `<span class="stars">${starStr(b? b.stars:0)}</span>`; }
      return `<button class="card${l.guide?" guide":""}${l.check?" check":""}${l.song?" song":""}" type="button" data-id="${esc(l.id)}"><div class="row"><span class="num">${label}</span>${mark}</div><h3>${esc(l.title)}</h3><p>${esc(l.sub)}</p></button>`;
    }).join("");
    const rm = g.songId ? `<button class="linkbtn${armedRemove===g.songId?" armed":""}" type="button" data-remove="${esc(g.songId)}">${armedRemove===g.songId?"Tap again to remove":"Remove song"}</button>` : "";
    const note = g.note ? `<p class="group-note">${esc(g.note)}</p>` : "";
    html += `<div class="group"><div class="group-head"><h2>${esc(g.name)}</h2>${rm}</div>${note}<div class="cards">${cards}</div></div>`;
  });
  $("groups").innerHTML = html;
  $("groups").querySelectorAll(".card").forEach(c=>c.addEventListener("click",()=>openLesson(c.dataset.id)));
  $("groups").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{
    const id = b.dataset.remove;
    if(armedRemove!==id){ armedRemove = id; renderHome(); return; }
    songs = songs.filter(p=>p.id!==id); store.set("songs", songs); armedRemove = null; buildLessons(); renderHome();
  }));
  const nx = nextUp();
  $("nextBox").innerHTML = nx ? `<div class="next"><div><div class="lbl">Up next</div><div class="ttl">${esc(nx.title)}</div></div><button class="btn" type="button" id="nextGo">${nx.guide?"Read":"Start"} →</button></div>` : "";
  if(nx) $("nextGo").addEventListener("click", ()=>openLesson(nx.id));
  // practise again: finished lessons you haven't played for the longest time, weakest first on a tie
  const done = LESSONS.filter(l=>best[l.id] && !l.guide && l.id!=="free" && l!==nx);
  done.sort((a,b)=>((played[a.id]||0)-(played[b.id]||0)) || (best[a.id].stars-best[b.id].stars));
  const pick = done.slice(0,3);
  $("againBox").innerHTML = pick.length ? `<div class="again"><div class="lbl">Practise again</div><ul>${pick.map(l=>`<li><span>${esc(l.title)}<small>${starStr(best[l.id].stars)}</small></span><button class="btn ghost" type="button" data-again="${esc(l.id)}">Play</button></li>`).join("")}</ul></div>` : "";
  $("againBox").querySelectorAll("[data-again]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.again)));
}

// ---------- keyboard ----------
const keyEls = {};
(function buildKb(){
  const whites = []; for(let m=LOW;m<=HIGH;m++) if(!isBlack(m)) whites.push(m);
  const w = 100/whites.length, bw = w*0.6;
  let wi = 0;
  for(let m=LOW;m<=HIGH;m++){
    const el = document.createElement("div");
    el.className = "key " + (isBlack(m)?"black":"white");
    el.dataset.m = m;
    if(isBlack(m)){ el.style.left = (wi*w - bw/2)+"%"; el.style.width = bw+"%"; }
    else{
      el.style.left = (wi*w)+"%"; el.style.width = w+"%"; wi++;
      const n = NAMES[m%12], oct = Math.floor(m/12)-1;
      el.innerHTML = `<span class="lbl">${n}${n==="C"?`<small>${m===60?"middle C":"C"+oct}</small>`:""}</span>`;
    }
    el.addEventListener("pointerdown", e=>{ e.preventDefault(); try{el.setPointerCapture(e.pointerId);}catch(_){} press(m, 0.8); });
    const up = ()=>release(m);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up);
    kb.appendChild(el); keyEls[m] = el;
  }
})();
function flashKey(m, cls){
  const el = keyEls[m]; if(!el) return;
  el.classList.remove("good","bad"); void el.offsetWidth; el.classList.add(cls);
  setTimeout(()=>el.classList.remove(cls), 260);
}
// keep the lit keys in view when the keyboard is wider than the screen
function scrollToKeys(ms){
  const sc = $("kbScroll"); if(!sc || !ms.length || sc.scrollWidth <= sc.clientWidth) return;
  const els = ms.map(m=>keyEls[m]).filter(Boolean); if(!els.length) return;
  const left = Math.min(...els.map(e=>e.offsetLeft)), right = Math.max(...els.map(e=>e.offsetLeft+e.offsetWidth));
  const pad = 40;
  if(left - pad < sc.scrollLeft) sc.scrollLeft = Math.max(0, left - pad);
  else if(right + pad > sc.scrollLeft + sc.clientWidth) sc.scrollLeft = right + pad - sc.clientWidth;
}

// ---------- hands ----------
const FINGERS = [
  {n:1, x:-62, top:100, bot:182, w:30, a:-40},
  {n:2, x:-36, top:34,  bot:132, w:27, a:-5},
  {n:3, x:-7,  top:20,  bot:132, w:28, a:0},
  {n:4, x:22,  top:32,  bot:132, w:27, a:5},
  {n:5, x:49,  top:60,  bot:136, w:24, a:12}
];
function rot(px,py,cx,cy,deg){ const r=deg*Math.PI/180, dx=px-cx, dy=py-cy; return [cx+dx*Math.cos(r)-dy*Math.sin(r), cy+dx*Math.sin(r)+dy*Math.cos(r)]; }
const fingerEls = {L:{}, R:{}};
(function buildHands(){
  const NS = "http://www.w3.org/2000/svg";
  [["L",170],["R",470]].forEach(([h,cx])=>{
    const g = document.createElementNS(NS,"g"); g.setAttribute("id","hand"+h);
    const mir = h==="L" ? -1 : 1;
    FINGERS.forEach(f=>{
      const fx = cx + mir*f.x, a = mir*f.a;
      const fg = document.createElementNS(NS,"g"); fg.setAttribute("class","finger"); fg.style.setProperty("--fc", fc(f.n));
      const r = document.createElementNS(NS,"rect");
      r.setAttribute("x", fx - f.w/2); r.setAttribute("y", f.top); r.setAttribute("width", f.w); r.setAttribute("height", f.bot-f.top);
      r.setAttribute("rx", f.w/2); r.setAttribute("transform", `rotate(${a} ${fx} ${f.bot})`);
      const [tx,ty] = rot(fx, f.top+17, fx, f.bot, a);
      const c = document.createElementNS(NS,"circle"); c.setAttribute("class","tipdot"); c.setAttribute("cx",tx); c.setAttribute("cy",ty); c.setAttribute("r",11);
      const t = document.createElementNS(NS,"text"); t.setAttribute("x",tx); t.setAttribute("y",ty); t.textContent = f.n;
      fg.append(r,c,t); g.appendChild(fg); fingerEls[h][f.n] = fg;
    });
    const palm = document.createElementNS(NS,"rect");
    palm.setAttribute("class","palm"); palm.setAttribute("x",cx-66); palm.setAttribute("y",118); palm.setAttribute("width",132); palm.setAttribute("height",100); palm.setAttribute("rx",38);
    g.appendChild(palm);
    const lbl = document.createElementNS(NS,"text"); lbl.setAttribute("class","hand-label"); lbl.setAttribute("x",cx); lbl.setAttribute("y",240);
    lbl.textContent = h==="L" ? "Left hand" : "Right hand";
    g.appendChild(lbl);
    handsSvg.appendChild(g);
  });
})();
// notes: [{hand, finger}] to light up; empty clears
function showFingers(notes){
  ["L","R"].forEach(h=>{ for(const k in fingerEls[h]) fingerEls[h][k].classList.remove("active","wrong"); });
  const hands = new Set(notes.map(n=>n.hand));
  ["L","R"].forEach(h=>$("hand"+h).classList.toggle("hand-dim", hands.size>0 && !hands.has(h)));
  notes.forEach(n=>fingerEls[n.hand][n.finger].classList.add("active"));
}

// ---------- sound ----------
let actx = null; const voices = {};
function audio(){ if(!actx){ try{ actx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(actx.state==="suspended") actx.resume(); return actx; }
function noteOnSound(m, vel, hold){
  if(!soundOn) return; const ctx = audio(); if(!ctx) return;
  noteOffSound(m, true);
  const f = 440*Math.pow(2,(m-69)/12), t = ctx.currentTime, peak = 0.22*vel+0.04;
  // a held note keeps ringing softly for its whole length, like a piano with the key down
  const ring = hold ? Math.max(hold, 0.4) : 4.2;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak, t+0.006);
  if(hold){ g.gain.exponentialRampToValueAtTime(peak*0.5, t+Math.min(0.6, ring*0.5)); g.gain.exponentialRampToValueAtTime(peak*0.22, t+ring); }
  else { g.gain.exponentialRampToValueAtTime(peak*0.35, t+0.9); g.gain.exponentialRampToValueAtTime(0.0006, t+ring); }
  const lp = ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.setValueAtTime(Math.min(9000,f*8),t); lp.frequency.exponentialRampToValueAtTime(Math.min(4000,f*3), t+0.8);
  const o1 = ctx.createOscillator(); o1.type="triangle"; o1.frequency.value=f;
  const o2 = ctx.createOscillator(); o2.type="sine"; o2.frequency.value=f*2; const g2 = ctx.createGain(); g2.gain.value=0.25;
  const o3 = ctx.createOscillator(); o3.type="sine"; o3.frequency.value=f*3.01; const g3 = ctx.createGain(); g3.gain.value=0.08;
  o1.connect(g); o2.connect(g2).connect(g); o3.connect(g3).connect(g); g.connect(lp).connect(ctx.destination);
  [o1,o2,o3].forEach(o=>{ o.start(t); o.stop(t+ring+(hold?1.2:0.1)); });
  voices[m] = {g, oscs:[o1,o2,o3]};
}
function noteOffSound(m, quick){
  const v = voices[m]; if(!v || !actx) return; delete voices[m];
  const t = actx.currentTime, d = quick? 0.03 : 0.28;
  try{ v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(v.g.gain.value,0.0006),t); v.g.gain.exponentialRampToValueAtTime(0.0006,t+d); v.oscs.forEach(o=>o.stop(t+d+0.02)); }catch(e){}
}
// metronome click at a performance.now() time; returns the oscillator so it can be cancelled
function clickAt(when, accent){
  const ctx = audio(); if(!ctx) return null;
  const t = Math.max(ctx.currentTime, ctx.currentTime + (when - performance.now())/1000);
  try{
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square"; o.frequency.value = accent ? 1760 : 1175;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(accent?0.16:0.09, t+0.002); g.gain.exponentialRampToValueAtTime(0.0001, t+0.05);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+0.06);
    return o;
  }catch(e){ return null; }
}

// ---------- lesson state ----------
let L = null;       // current lesson
let S = null;       // run state
let listening = false;
const pretty = n => n.name + (n.midi===60 ? " (middle C)" : n.oct);
function openLesson(id){
  stopTimed();
  const next = LESSONS.find(l=>l.id===id); if(!next) return;
  L = next;
  $("scrim").hidden = true; home.hidden = true;
  if(L.guide){
    stage.hidden = true; guide.hidden = false;
    $("gTitle").textContent = L.title; $("gBody").innerHTML = L.body;
    window.scrollTo(0,0); return;
  }
  guide.hidden = true;
  $("lessonTitle").textContent = L.title;
  $("lessonTip").innerHTML = L.tip;
  const free = L.id==="free";
  $("stats").hidden = free; $("listenBtn").hidden = free; $("restartBtn").hidden = free;
  document.querySelector(".bar").hidden = free; lineEl.hidden = free;
  $("startRow").hidden = !L.timed;
  $("speedBox").hidden = free;
  if(L.timed){
    $("beatDots").innerHTML = Array.from({length:L.meter},()=>"<i></i>").join("");
  }
  stage.hidden = false;
  window.scrollTo(0,0);
  reset();
  updateSpeedUI();
}
function syncMode(){
  if(!L || !L.timed) return;
  const c = clicksMode();
  $("modeLearn").classList.toggle("on", !c); $("modeClicks").classList.toggle("on", c);
  $("modeLearn").setAttribute("aria-pressed", String(!c)); $("modeClicks").setAttribute("aria-pressed", String(c));
  $("beatDots").hidden = !c;
  $("sAccL").textContent = c ? "% on-beat score" : "% accuracy";
  $("sNpmL").textContent = c ? "on the beat" : "notes / min";
}
function setMode(m){
  if(!L || !L.timed || listening) return;
  if(m==="clicks") tmodes[L.id] = "clicks"; else delete tmodes[L.id];
  store.set("tmodes", tmodes); reset(); updateSpeedUI();
}
$("modeLearn").addEventListener("click", ()=>setMode("learn"));
$("modeClicks").addEventListener("click", ()=>setMode("clicks"));
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function buildCheck(){
  // a fresh random set each time, no key twice in a row
  let pool = shuffle(L.pool.slice()), out = [];
  while(out.length < L.count){ if(!pool.length) pool = shuffle(L.pool.slice()); const p = pool.shift(); if(out.length && out[out.length-1]===p && pool.length) { pool.push(p); continue; } out.push(p); }
  L.steps = out.map(p=>({notes:p.notes, beats:1}));
}
function newRun(){ return {idx:0, errors:0, correct:0, start:0, end:0, marks:[], erred:false, done:false, got:new Set(), onbeat:0, near:0, missed:0, running:false}; }
function reset(){
  stopTimed();
  if(L && L.check) buildCheck();
  S = newRun(); S.missedKeys = new Set();
  if(L && L.timed) syncMode();
  else if(L){ $("sAccL").textContent = "% accuracy"; $("sNpmL").textContent = "notes / min"; }
  renderLine(); renderTarget(); renderStats();
  if(L.id==="free"){ caption.textContent = "Press any key"; showFingers([]); }
  else if(clicksMode()){ S.armed = true; caption.style.setProperty("--fc","var(--accent)"); caption.textContent = "Play the first note when you're ready. The clicks start with you, no countdown."; }
}
function countLabel(p, b, meter){
  const out = [];
  for(let q=p; q < p+b-1e-6; q+=0.5){
    const r = Math.round(q);
    if(Math.abs(q-r)<1e-6) out.push(String((r%meter)+1)); else if(q===p) out.push("&");
  }
  return out.join(" ");
}
function renderLine(){
  if(L.id==="free"){ lineEl.innerHTML=""; return; }
  lineEl.classList.toggle("timed", !!L.timed);
  let pos = 0;
  lineEl.innerHTML = L.steps.map((st,i)=>{
    const cls = ["tok"];
    if(S.marks[i]) cls.push(S.marks[i]);
    if(i===S.idx && !S.done){ cls.push("cur"); if(S.erred) cls.push("err"); }
    if(st.gap && i>0) cls.push("gap");
    let extra = "", style = "";
    if(L.timed){
      if(pos>0 && Math.abs(pos % L.meter) < 1e-6) cls.push("barl");
      extra = `<span class="cnt">${countLabel(pos, st.beats, L.meter)}</span>`;
      style = `--b:${Math.max(1, st.beats)};`;
      pos += st.beats;
    }
    if(st.rest){ cls.push("rest"); return `<span class="${cls.join(" ")}" style="${style}--fc:var(--muted)">rest${extra}</span>`; }
    const first = st.notes[0];
    const handsInStep = new Set(st.notes.map(n=>n.hand));
    const inner = st.notes.map(n=>{
      const sup = (handsInStep.size>1 || L.id==="b1" || L.id==="h1" || L.id==="k1") ? `<sup>${n.hand}</sup>` : "";
      const oc = L.showOct ? `<span class="oc">${n.oct}</span>` : "";
      return `<span class="nn" style="--fc:${fc(n.finger)}">${n.name}${oc}<sub>${n.finger}</sub>${sup}</span>`;
    }).join("");
    const mv = st.move ? `<span class="mv" title="Move your hand">↷</span>` : "";
    return `<span class="${cls.join(" ")}" style="${style}--fc:${fc(first.finger)}">${mv}${inner}${extra}</span>`;
  }).join("");
}
function clearTargets(){ Object.values(keyEls).forEach(el=>{ el.classList.remove("target"); const b=el.querySelector(".badge"); if(b) b.remove(); }); }
function setTarget(m, finger){
  const el = keyEls[m]; if(!el) return;
  el.classList.add("target"); el.style.setProperty("--fc", fc(finger));
  const b = document.createElement("span"); b.className="badge"; b.textContent=finger; el.appendChild(b);
}
function pending(st){ return st.notes.filter(n=>!S.got.has(n.midi)); }
function renderTarget(){
  clearTargets();
  if(L.id==="free" || S.done){ if(S.done) showFingers([]); return; }
  const st = L.steps[S.idx]; if(!st) return;
  if(st.rest && L.timed && !clicksMode() && !S.done){ S.marks[S.idx] = "ok"; S.idx++; renderLine(); renderStats(); if(S.idx >= L.steps.length){ finish(); return; } renderTarget(); hint("Rest: count it in your head, then play the next note."); return; }
  if(st.rest){ showFingers([]); caption.style.setProperty("--fc","var(--muted)"); caption.textContent = "Rest: count, but don't play"; return; }
  const left = pending(st);
  const hide = L.check && !S.erred;
  if(!hide){
    left.forEach(n=>setTarget(n.midi, n.finger));
    showFingers(left);
    scrollToKeys(left.map(n=>n.midi));
  } else showFingers([]);
  caption.style.setProperty("--fc", fc(left[0].finger));
  let pre = st.move ? "Move your hand · " : "";
  if(L.check) pre = hide ? "Find it: " : "This one · ";
  const hold = (L.timed && !clicksMode() && st.beats!==1) ? ` <span class="fname">· hold for ${st.beats===0.5?"half a count":st.beats+" counts"}</span>` : "";
  if(st.notes.length===1){
    const t = st.notes[0];
    caption.innerHTML = `${pre}${t.hand==="R"?"Right":"Left"} hand · <span class="fname">finger ${t.finger}, ${FNAME[t.finger]}</span> → ${pretty(t)}${hold}`;
  } else {
    const hs = new Set(st.notes.map(n=>n.hand));
    const two = hs.size>1;
    const parts = st.notes.map(n=>`<span class="fname" style="--fc:${fc(n.finger)};color:var(--fc)">${two?(n.hand==="R"?"right ":"left "):""}finger ${n.finger} ${pretty(n)}${S.got.has(n.midi)?" ✓":""}</span>`).join(" + ");
    const who = two ? "Both hands together" : (st.notes[0].hand==="R" ? "Right hand chord" : "Left hand chord");
    caption.innerHTML = `${pre}${who}: ${parts}`;
  }
}
function renderStats(){
  if(!S || !L || L.id==="free") return {acc:100,npm:0,mins:0};
  const mins = S.start ? ((S.end||performance.now()) - S.start)/60000 : 0;
  let acc, npm;
  if(clicksMode()){
    const nNotes = L.steps.filter(s=>!s.rest).length;
    const judged = S.onbeat + S.near + S.missed;
    acc = judged || S.errors ? Math.max(0, Math.round(100*(S.onbeat + 0.5*S.near)/Math.max(1, (S.done? nNotes : judged) + S.errors))) : 100;
    npm = S.onbeat;
    $("sNpm").textContent = `${S.onbeat}/${nNotes}`;
  } else {
    const total = S.correct + S.errors;
    acc = total ? Math.round(S.correct/total*100) : 100;
    npm = mins>0.02 ? Math.round(S.correct/mins) : 0;
    $("sNpm").textContent = npm;
  }
  $("sAcc").textContent = acc; $("sErr").textContent = S.errors + S.missed;
  $("sProg").textContent = `${S.idx}/${L.steps.length}`;
  $("barFill").style.width = L.steps.length ? (S.idx/L.steps.length*100)+"%" : "0";
  return {acc, npm, mins};
}
setInterval(()=>{ if(S && S.start && !S.done && !stage.hidden && !clicksMode()) renderStats(); }, 1000);

function displayNote(m){
  if(m>=LOW && m<=HIGH) return m;
  let d = m; while(d<LOW) d+=12; while(d>HIGH) d-=12; return d;
}
let hintTimer = 0;
function hint(text){
  caption.textContent = text;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(()=>{ if(L && L.id!=="free" && S && !S.done) renderTarget(); }, 1600);
}
// a Check always needs the exact key; other lessons follow the "any octave" switch
const matches = (m, n) => (anyOct && !(L && L.check)) ? (m%12===n.midi%12) : (m===n.midi);

function advance(){
  S.idx++; S.erred = false; S.got = new Set(); S.keys = new Set(); clearTimeout(hintTimer);
  if(S.idx >= L.steps.length) finish(); else renderTarget();
}
const held = new Set();
function press(m, vel){
  if(listening) return;
  noteOnSound(m, vel);
  const dm = displayNote(m);
  held.add(dm); keyEls[dm] && keyEls[dm].classList.add("down");
  if(stage.hidden || !L) return;
  if(L.id==="free"){ freeInfo(m, dm); return; }
  if(!S || S.done) return;
  if(clicksMode()){ pressTimed(m, dm); return; }
  const st = L.steps[S.idx]; if(!st) return;
  if(!S.start) S.start = performance.now();
  if(S.keys && S.keys.has(m)) { renderLine(); return; }   // this key already counted for this chord
  const hit = pending(st).find(n=>m===n.midi) || pending(st).find(n=>matches(m,n));
  if(hit){
    S.got.add(hit.midi); (S.keys = S.keys || new Set()).add(m); flashKey(dm, "good");
    if(pending(st).length===0){
      S.marks[S.idx] = S.erred ? "fixed" : "ok"; S.correct++;
      advance();
    } else renderTarget();
  } else if(st.notes.some(n=>S.got.has(n.midi) && matches(m,n))){
    // pressed again a key of this chord that was already counted: ignore
  } else {
    S.errors++;
    if(L.check && !S.erred){
      // missed in a check: show the key now, and ask it again at the end
      st.notes.forEach(n=>S.missedKeys.add(pretty(n)));
      if((st.again||0) < 2) L.steps.push({notes:st.notes, beats:1, again:(st.again||0)+1});
      S.erred = true; flashKey(dm, "bad"); renderTarget();
      const oct = st.notes.some(n=>n.midi%12===m%12);
      hint(oct ? "Right note, wrong octave. The right key is lit up now, and it'll come back at the end." : "Not that one. It's lit up now, and it'll come back at the end.");
      renderLine(); renderStats(); return;
    }
    S.erred = true;
    flashKey(dm, "bad");
    const near = pending(st).find(n=>m%12===n.midi%12);
    if(near) hint(`Right note, wrong octave. Use the ${near.name} lit up for your ${near.hand==="R"?"right":"left"} hand.`);
    lineEl.classList.remove("shake"); void lineEl.offsetWidth; lineEl.classList.add("shake");
  }
  renderLine(); renderStats();
}
function release(m){
  noteOffSound(m);
  const d = displayNote(m);
  held.delete(d); keyEls[d] && keyEls[d].classList.remove("down");
}
const SHARP = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"], FLAT = ["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
function freeInfo(m, dm){
  const pc = m%12, oct = Math.floor(m/12)-1;
  const name = SHARP[pc]===FLAT[pc] ? SHARP[pc] : `${SHARP[pc]} / ${FLAT[pc]}`;
  const where = m===60 ? " (middle C)" : oct;
  clearTargets();
  const letter = SHARP[pc];
  if("CDEFG".includes(letter) && letter.length===1 && ((m>=48 && m<=55) || (m>=60 && m<=67))){
    const hand = m>=60 ? "R" : "L";
    const f = POS[hand][letter][1];
    setTarget(dm, f); showFingers([{hand, finger:f}]);
    caption.style.setProperty("--fc", fc(f));
    caption.innerHTML = `${name}${where} · ${hand==="R"?"right":"left"} hand <span class="fname">finger ${f}, ${FNAME[f]}</span> in C position`;
  } else {
    showFingers([]);
    caption.textContent = `${name}${where}`;
  }
}

// ---------- practice speed ----------
function speedPct(){ const v = L && speeds[L.id]; return SPEEDS.includes(v) ? v : SPEED_START; }
function playTempo(){ return Math.max(20, Math.round((L.tempo||90)*speedPct()/100)); }
function updateSpeedUI(){
  if(!L) return;
  const p = speedPct(), busy = listening || !!(S && S.running);
  $("speedTxt").textContent = p+"%";
  $("speedBox").classList.toggle("full", p===100);
  $("slowerBtn").disabled = busy || p===SPEEDS[0];
  $("fasterBtn").disabled = busy || p===SPEEDS[SPEEDS.length-1];
  if(L.timed && !clicksMode()) $("tempoTxt").textContent = "Play each key when you're ready. Listen plays it in rhythm.";
  else if(L.timed) $("tempoTxt").textContent = p===100
    ? `${L.tempo} beats a minute, full speed · ${L.meter} beats in a bar`
    : `${playTempo()} beats a minute at ${p}% · full speed is ${L.tempo} · ${L.meter} beats in a bar`;
}
function changeSpeed(dir){
  if(!L || listening || (S && S.running)) return;
  const i = SPEEDS.indexOf(speedPct()), j = Math.min(SPEEDS.length-1, Math.max(0, i+dir));
  speeds[L.id] = SPEEDS[j]; store.set("speeds", speeds);
  updateSpeedUI();
  hint(SPEEDS[j]===100 ? "Full speed: the real tempo." : `Practice speed ${SPEEDS[j]}%. Listen${L.timed?" and the clicks":""} will go at this speed.`);
}
$("slowerBtn").addEventListener("click", ()=>changeSpeed(-1));
$("fasterBtn").addEventListener("click", ()=>changeSpeed(1));

// ---------- timed (rhythm) lessons ----------
let timedTimer = 0, clicks = [];
function beatMs(){ return 60000/playTempo(); }
function windowFor(i){ return Math.min(520, L.steps[i].beats*beatMs()*0.6); }
function stopTimed(){
  clearInterval(timedTimer); timedTimer = 0;
  clicks.forEach(o=>{ try{ o.stop(); }catch(e){} }); clicks = [];
  if(S) S.running = false;
  document.querySelectorAll("#beatDots i").forEach(d=>d.classList.remove("on","one"));
  if(L && !stage.hidden) updateSpeedUI();
}
// the clock starts on your first note: no countdown to wait through
function startTimed(firstIdx){
  if(!L || !clicksMode() || listening) return;
  audio();
  const bm = beatMs(), now = performance.now();
  let off = 0; for(let i=0;i<firstIdx;i++) off += L.steps[i].beats;
  S.t0 = now - off*bm; S.lead = 0;
  let t = S.t0; S.onsets = L.steps.map(st=>{ const o = t; t += st.beats*bm; return o; });
  S.tEnd = t; S.running = true; S.armed = false; S.start = now;
  const total = Math.round((t - S.t0)/bm);
  for(let k=0;k<total;k++){ const at = S.t0 + k*bm; if(at > now + 20) { const o = clickAt(at, k%L.meter===0); if(o) clicks.push(o); } }
  for(let i=0;i<firstIdx;i++) S.marks[i] = "ok";
  S.idx = firstIdx;
  timedTimer = setInterval(timedTick, 20);
  updateSpeedUI();
}
function timedTick(){
  if(!S || !S.running) return;
  const now = performance.now(), bm = beatMs();
  const k = Math.floor((now - (S.t0 - S.lead))/bm);
  document.querySelectorAll("#beatDots i").forEach((d,i)=>{ const on = k>=0 && i===((k%L.meter)+L.meter)%L.meter; d.classList.toggle("on", on); d.classList.toggle("one", on && i===0); });
  let changed = false;
  while(S.idx < L.steps.length){
    const st = L.steps[S.idx], on = S.onsets[S.idx];
    if(st.rest){ if(now >= on){ S.marks[S.idx] = "ok"; S.idx++; S.erred=false; changed = true; continue; } break; }
    if(now > on + windowFor(S.idx)){ S.marks[S.idx] = "err"; S.missed++; S.idx++; S.erred=false; changed = true; continue; }
    break;
  }
  if(changed){ renderLine(); renderStats(); if(S.idx < L.steps.length) renderTarget(); }
  if(S.idx >= L.steps.length){ S.running = false; clearInterval(timedTimer); timedTimer = 0; finish(); }
}
function pressTimed(m, dm){
  if(!S.running){
    if(!S.armed) return;
    let fi = 0; while(fi < L.steps.length && L.steps[fi].rest) fi++;
    const first = L.steps[fi];
    if(first && matches(m, first.notes[0])){
      startTimed(fi); flashKey(dm, "good"); S.marks[fi] = "ok"; S.onbeat++; S.idx = fi+1;
      renderLine(); renderStats(); if(S.idx < L.steps.length) renderTarget(); else finish();
    } else { flashKey(dm, "bad"); hint("Start with the lit key. The clicks begin when you play it."); }
    return;
  }
  const now = performance.now();
  const st = L.steps[S.idx]; if(!st) return;
  if(st.rest){ S.errors++; flashKey(dm,"bad"); hint("That's a rest. Count it, but don't play."); renderStats(); return; }
  const n = st.notes[0], dt = now - S.onsets[S.idx], w = windowFor(S.idx);
  if(matches(m, n) && dt >= -w){
    const good = Math.abs(dt) <= Math.min(220, w*0.6);
    S.marks[S.idx] = good ? "ok" : "fixed";
    flashKey(dm, "good");
    S.idx++; S.erred = false;
    if(S.idx < L.steps.length) renderTarget();
    if(good) S.onbeat++; else { S.near++; hint(dt<0 ? "A little early. Wait for the click." : "A little late. Play right on the click."); }
  } else {
    S.errors++; S.erred = true; flashKey(dm, "bad");
    if(matches(m, n)) hint("Too early. Wait for the click.");
  }
  renderLine(); renderStats();
  if(S.idx >= L.steps.length){ S.running = false; clearInterval(timedTimer); timedTimer = 0; finish(); }
}

function finish(){
  if(S.done) return;
  S.done = true; S.end = performance.now(); stopTimed();
  const {acc, npm, mins} = renderStats();
  const timedRun = clicksMode();
  let stars = timedRun ? (acc>=90 ? 3 : acc>=70 ? 2 : 1) : (acc>=95 ? 3 : acc>=80 ? 2 : 1);
  if(L.check){ const miss = S.missedKeys.size, n = new Set(L.steps.map(x=>x.notes.map(pretty).join("+"))).size; stars = miss===0 ? 3 : miss<=2 ? 2 : 1; }
  played[L.id] = Date.now(); store.set("played", played);
  const prev = best[L.id];
  if(!prev || stars>prev.stars || (stars===prev.stars && npm>prev.npm)){ best[L.id] = {stars, acc, npm}; store.set("best", best); }
  renderLine(); renderTarget();
  $("rStars").innerHTML = starStr(stars);
  $("rTitle").textContent = stars===3 ? "Clean run!" : stars===2 ? "Nicely done" : "Lesson complete";
  if(timedRun){
    const sp = speedPct();
    $("rMsg").textContent = stars===3 ? (sp<100 ? `Right on the beat at ${sp}% speed. Tap + to go a step faster.` : "Right on the beat at full speed. Try it again and count out loud.") : "Count out loud with the clicks and press right on each one. Getting the timing even matters more than speed.";
    $("rAccL").textContent = "on-beat score"; $("rNpmL").textContent = "notes right on the beat";
    $("rNpm").textContent = `${S.onbeat}/${L.steps.filter(s=>!s.rest).length}`;
  } else {
    $("rMsg").textContent = stars===3 ? "Try it again a little faster, or move on." : stars===2 ? "Get 95% accuracy for three stars. Slow down a little and watch the finger colour." : "Go slower and look at the lit key before you press. Accuracy first, speed comes later.";
    $("rAccL").textContent = "accuracy"; $("rNpmL").textContent = "notes per minute";
    $("rNpm").textContent = npm;
    if(L.timed) $("rMsg").textContent = stars===3 ? "You know the notes. Now tap “With the clicks” to play it in time." : $("rMsg").textContent;
    if(L.check){
      const miss = [...S.missedKeys];
      $("rTitle").textContent = miss.length ? "Almost there" : "You know these keys";
      $("rMsg").textContent = miss.length ? `Keys to practise: ${miss.join(", ")}. You got them right the second time; try the check again later.` : "Every key right first time, with nothing lit up.";
    }
  }
  $("rAcc").textContent = acc+"%"; $("rErr").textContent = S.errors + S.missed;
  const secs = Math.max(0, Math.round(mins*60)); $("rTime").textContent = Math.floor(secs/60)+":"+String(secs%60).padStart(2,"0");
  const i = LESSONS.indexOf(L), next = LESSONS[i+1];
  $("rNext").hidden = !next; if(next) $("rNext").textContent = (next.id==="free"?"Free play":"Next lesson")+" →";
  setTimeout(()=>{ if(S && S.done && !stage.hidden){ $("scrim").hidden = false; $("rNext").focus(); } }, 350);
}

// listen: play the lesson with the guide moving along
async function listen(){
  if(listening || !L || L.id==="free") return;
  stopTimed();
  const wasOn = soundOn; soundOn = true; audio();
  listening = true; $("listenBtn").disabled = true; $("restartBtn").disabled = true; $("startBtn").disabled = true; updateSpeedUI();
  const lesson = L, pct = speedPct()/100;
  S = newRun();
  const useBeats = lesson.timed || lesson.beatsListen;
  const bm = 60000/playTempo();
  const wait = ms => new Promise(r=>setTimeout(r, ms));
  if(lesson.timed){ for(let k=0;k<lesson.meter;k++){ const o = clickAt(performance.now()+k*bm, k===0); if(o) clicks.push(o); } await wait(lesson.meter*bm); }
  // keep to the clock, so long notes last exactly their beats and nothing drifts
  let next = performance.now();
  for(let i=0;i<lesson.steps.length;i++){
    if(stage.hidden || L!==lesson) break;
    S.idx = i; renderLine(); renderTarget();
    const st = lesson.steps[i];
    const dur = useBeats ? st.beats*bm : 470/pct;
    if(lesson.timed) { const o = clickAt(performance.now(), false); if(o) clicks.push(o); }
    // a note sounds until the next one starts; only a short lift between notes
    const lift = useBeats ? Math.min(60, dur*0.12) : Math.min(90, dur*0.2);
    st.notes.forEach(n=>{ noteOnSound(n.midi, 0.7, (dur-lift)/1000); keyEls[n.midi].classList.add("down"); });
    next += dur;
    await wait(Math.max(60, next - lift - performance.now()));
    st.notes.forEach(n=>{ keyEls[n.midi].classList.remove("down"); noteOffSound(n.midi); });
    await wait(Math.max(0, next - performance.now()));
  }
  soundOn = wasOn; listening = false; $("listenBtn").disabled = false; $("restartBtn").disabled = false; $("startBtn").disabled = false;
  if(L===lesson && !stage.hidden){ reset(); updateSpeedUI(); }
}

// ---------- computer keys ----------
const KEYMAP = {a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72, z:48,x:50,c:52,v:53,b:55,n:57,m:59};
document.addEventListener("keydown", e=>{
  if(e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if(!$("scrim").hidden){ if(e.key==="Enter"){ e.preventDefault(); $("rNext").hidden ? $("rAgain").click() : $("rNext").click(); } return; }
  const m = KEYMAP[e.key.toLowerCase()]; if(m==null || stage.hidden) return;
  e.preventDefault(); press(m, 0.75);
});
document.addEventListener("keyup", e=>{ const m = KEYMAP[(e.key||"").toLowerCase()]; if(m!=null) release(m); });

// ---------- MIDI ----------
let midiAccess = null;
function setMidi(state, text, note){
  const b = $("midiBtn"); b.classList.toggle("on", state==="on"); b.classList.toggle("err", state==="err");
  $("midiTxt").textContent = text; $("midiNote").textContent = note || "";
}
function hookInputs(){
  const ins = [...midiAccess.inputs.values()];
  ins.forEach(i=>{ i.onmidimessage = onMidi; });
  if(ins.length) setMidi("on", "Keyboard: " + ins.map(i=>i.name||"MIDI device").join(", "), soundOn ? "If your keyboard has its own speakers, you can turn Sound off here." : "");
  else setMidi("err", "No MIDI keyboard found", "Plug the keyboard in by USB. It connects on its own once it's plugged in.");
}
function onMidi(e){
  const [st, d1, d2] = e.data; const cmd = st & 0xf0;
  if(cmd===0x90 && d2>0) press(d1, d2/127);
  else if(cmd===0x80 || (cmd===0x90 && d2===0)) release(d1);
}
async function connectMidi(){
  if(!navigator.requestMIDIAccess){ setMidi("err","MIDI not available here","This browser can't read MIDI keyboards. Use Chrome or Edge, or tap the keys on screen."); return; }
  try{
    midiAccess = await navigator.requestMIDIAccess({sysex:false});
    midiAccess.onstatechange = hookInputs; hookInputs();
  }catch(err){
    setMidi("err","MIDI blocked here","This view isn't allowed to read MIDI. Open the app in Chrome to use your keyboard, or tap the keys on screen.");
  }
}
$("midiBtn").addEventListener("click", connectMidi);
try{ if(navigator.permissions && navigator.requestMIDIAccess){ navigator.permissions.query({name:"midi"}).then(p=>{ if(p.state==="granted") connectMidi(); }).catch(()=>{}); } }catch(e){}

// ---------- toggles & nav ----------
function syncToggles(){
  $("soundBtn").setAttribute("aria-pressed", soundOn); $("soundBtn").textContent = soundOn ? "Sound on" : "Sound off";
  $("octBtn").setAttribute("aria-pressed", anyOct); $("octBtn").textContent = anyOct ? "Any octave counts" : "Exact octave only";
}
$("soundBtn").addEventListener("click", ()=>{ soundOn = !soundOn; store.set("sound", soundOn); syncToggles(); if(soundOn) audio(); if(midiAccess) hookInputs(); });
$("octBtn").addEventListener("click", ()=>{ anyOct = !anyOct; store.set("anyOct2", anyOct); syncToggles(); });
function goHome(){ stopTimed(); $("scrim").hidden = true; stage.hidden = true; guide.hidden = true; home.hidden = false; clearTargets(); renderHome(); window.scrollTo(0,0); }
function goNext(){ const i = L ? LESSONS.indexOf(L) : -1; const next = LESSONS[i+1]; $("scrim").hidden = true; if(next && L) openLesson(next.id); else goHome(); }
$("backBtn").addEventListener("click", goHome);
$("gBack").addEventListener("click", goHome);
$("gDone").addEventListener("click", ()=>{ if(L && L.guide){ best[L.id] = {stars:3, acc:100, npm:0}; store.set("best", best); } goNext(); });
$("restartBtn").addEventListener("click", ()=>{ if(L) reset(); });
$("startBtn").addEventListener("click", startTimed);
$("listenBtn").addEventListener("click", listen);
$("rHome").addEventListener("click", goHome);
$("rAgain").addEventListener("click", ()=>{ $("scrim").hidden = true; if(L) reset(); else goHome(); });
$("rNext").addEventListener("click", goNext);
$("scrim").addEventListener("click", e=>{ if(e.target === $("scrim")) goHome(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !$("scrim").hidden) goHome(); });

// ---------- add a song from a link (#song=...) ----------
function b64urlDecode(s){
  s = s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s += "=";
  const bin = atob(s);
  if(typeof TextDecoder==="function"){ const bytes = new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }
  return decodeURIComponent(Array.from(bin, c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")).join(""));
}
function importSong(){
  const h = location.hash || "";
  if(!h.startsWith("#song=")) return;
  const banner = $("banner");
  try{
    const p = JSON.parse(b64urlDecode(h.slice(6)));
    const title = String(p.title||"").slice(0,80).trim();
    const parts = Array.isArray(p.parts) ? p.parts.slice(0,20).map(x=>({
      title:String(x.title||"").slice(0,80), sub:String(x.sub||"").slice(0,120), tip:String(x.tip||"").slice(0,800),
      hand:x.hand==="L"?"L":"R", seq:String(x.seq||"").slice(0,6000), timed:!!x.timed,
      tempo:+x.tempo>0 ? Math.min(200,Math.max(30,+x.tempo)) : undefined, meter:[2,3,4,6].includes(+x.meter)?+x.meter:undefined
    })) : [];
    const ok = parts.filter(x=>{ try{ return seq(x.hand, x.seq).length>0; }catch(e){ return false; } });
    if(!title || !ok.length) throw new Error("empty");
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40) || "song";
    const pack = {id, title, note:String(p.note||"").slice(0,300), tempo:Math.min(200,Math.max(30,+p.tempo||72)), meter:[2,3,4,6].includes(+p.meter)?+p.meter:4, parts:ok};
    songs = songs.filter(s=>s.id!==id); songs.push(pack); store.set("songs", songs);
    buildLessons();
    banner.classList.remove("bad");
    banner.textContent = `Added “${title}”: ${ok.length} lessons, at the bottom of the list under My songs. They're saved on this device.`;
  }catch(e){
    banner.classList.add("bad");
    banner.textContent = "That song link didn't work. Ask for a new one.";
  }
  banner.hidden = false;
  try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
}
window.addEventListener("hashchange", ()=>{ if((location.hash||"").startsWith("#song=")){ importSong(); goHome(); } });

// ---------- install as an app ----------
let installEvt = null;
window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); installEvt = e; $("installBtn").hidden = false; });
window.addEventListener("appinstalled", ()=>{ installEvt = null; $("installBtn").hidden = true; });
$("installBtn").addEventListener("click", async ()=>{
  if(!installEvt) return;
  installEvt.prompt();
  try{ await installEvt.userChoice; }catch(e){}
  installEvt = null; $("installBtn").hidden = true;
});
try{
  if("serviceWorker" in navigator && location.protocol==="https:" && window.top===window && /github\.io$/.test(location.hostname)){
    window.addEventListener("load", ()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
  }
}catch(e){}

importSong();
syncToggles(); renderHome();
