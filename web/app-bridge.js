
// ---------- Melo Piano: app bridge (phone layout, saved progress, sound) ----------
(function(){
  const post = m => { try{ if(window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(m)); }catch(e){} };
  // play through the silent switch, like any music app
  try{ if(navigator.audioSession) navigator.audioSession.type = "playback"; }catch(e){}
  document.documentElement.style.setProperty("--whites", String(kb.querySelectorAll(".key.white").length));

  // keep the current note of the line in view
  const follow = ()=>{
    const cur = lineEl.querySelector(".tok.cur"); if(!cur || lineEl.scrollWidth <= lineEl.clientWidth) return;
    lineEl.scrollLeft = Math.max(0, cur.offsetLeft - lineEl.clientWidth/2 + cur.offsetWidth/2);
  };
  new MutationObserver(follow).observe(lineEl, {childList:true});

  // centre the keyboard on the keys of the first step, or on middle C
  function centreOn(ms){
    const sc = $("kbScroll"); if(!sc || sc.scrollWidth <= sc.clientWidth) return;
    const els = ms.map(m=>keyEls[m]).filter(Boolean); if(!els.length) return;
    const left = Math.min(...els.map(e=>e.offsetLeft)), right = Math.max(...els.map(e=>e.offsetLeft+e.offsetWidth));
    sc.scrollLeft = Math.max(0, (left+right)/2 - sc.clientWidth/2);
  }
  // ---------- learning path, streak and Melo Plus ----------
  let PRO = !!window.__MELO_PRO;
  const FREE_GROUPS = ["Jingle Bells", "When the Saints Go Marching In", "Twinkle, Twinkle, Little Star"];
  const isFree = l => l.id==="free" || l.level==="Level 1 · Basics" || (l.song && FREE_GROUPS.includes(l.group));
  const needsPlus = l => !PRO && !isFree(l);
  const pathList = () => LESSONS.filter(l=>l.id!=="free");
  // a lesson opens once every lesson before it on the path is done
  function firstOpenIndex(){ const p = pathList(); const i = p.findIndex(l=>!best[l.id]); return i<0 ? p.length-1 : i; }
  const reached = l => { if(window.__MELO_OPEN_ALL) return true; const i = pathList().indexOf(l); return i<0 || i <= firstOpenIndex(); };   // open-all is only for screenshots

  const dayKey = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  let days = store.get("days", []); if(!Array.isArray(days)) days = [];
  function streak(){
    const set = new Set(days); const d = new Date(); let n = 0;
    if(!set.has(dayKey(d))) d.setDate(d.getDate()-1);          // today not played yet: yesterday still counts
    while(set.has(dayKey(d))){ n++; d.setDate(d.getDate()-1); }
    return n;
  }
  const FLAME = `<svg class="flame" viewBox="0 0 24 30" aria-hidden="true"><defs><linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff4d8d"/><stop offset=".55" stop-color="#ff9a3d"/><stop offset="1" stop-color="#ffd23d"/></linearGradient></defs><path d="M12 1c1.5 5 7 7.5 7 15a7 7 0 0 1-14 0c0-3.6 2-5.7 3.4-7.2.3 2.4 1.5 3.6 2.6 4.2C10.2 9 10.5 5 12 1z" fill="url(#fl)"/><path d="M12 15c.8 2.2 3.2 3.2 3.2 6.3a3.2 3.2 0 0 1-6.4 0c0-1.8 1.1-2.9 1.9-3.6.2 1 .7 1.6 1.3 1.9-.3-1.7-.4-3 0-4.6z" fill="#fff" opacity=".85"/></svg>`;
  const LOCK = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  function streakBox(){
    const n = streak(), set = new Set(days), today = new Date();
    const week = Array.from({length:7}, (_,i)=>{ const d = new Date(today); d.setDate(d.getDate()-6+i); return {on:set.has(dayKey(d)), t:"SMTWTFS"[d.getDay()], now:i===6}; });
    const msg = n===0 ? "Play one lesson today to start a streak." : set.has(dayKey(today)) ? "You practised today. See you tomorrow!" : "Play one lesson today to keep it going.";
    return `<div class="streak">${FLAME}<div class="sk-main"><b>${n}</b><span>${n===1?"day streak":"day streak"}</span><small>${msg}</small></div><div class="sk-week">${week.map(w=>`<i class="${w.on?"on":""}${w.now?" now":""}"><em>${w.t}</em></i>`).join("")}</div></div>`;
  }
  const plusBar = () => PRO ? "" : `<button class="plusbar" type="button" id="plusBtn"><span><b>Melo Plus</b><small>Every level and every song · 1 month free</small></span><span class="go">Try free</span></button>`;

  function pathHtml(){
    const list = pathList(), cur = firstOpenIndex();
    const X = [0, 54, 84, 54, 0, -54, -84, -54];
    let html = "", lastLevel = null, lastGroup = null, k = 0, n = 0, g = 0;
    list.forEach((l, i)=>{
      if(l.level!==lastLevel){ lastLevel = l.level; html += `<h2 class="level-h">${esc(l.level)}</h2>` + (LEVEL_INFO[l.level] ? `<p class="level-p">${LEVEL_INFO[l.level]}</p>` : ""); }
      if(l.group!==lastGroup){ lastGroup = l.group; g++; html += `<div class="unit" style="--gc:var(--f${[4,1,2,3,5][g%5]})"><small>${l.song?"Song":"Unit"}</small><b>${esc(l.group)}</b></div>`; k = 0; }
      const b = best[l.id], open = i <= cur, here = i===cur && !b, plus = needsPlus(l);
      if(!l.guide && !l.check && !l.song) n++;
      const face = b ? "✓" : !open ? LOCK : l.song ? "♪" : l.check ? "★" : l.guide ? "i" : String(n);
      const cls = ["node", b?"done":"", open?"":"locked", here?"current":"", l.check?"check":"", l.song?"song":""].join(" ");
      const stars = b && !l.guide ? `<span class="stars">${starStr(b.stars)}</span>` : "";
      html += `<div class="nwrap" style="--x:${X[k++%X.length]}px;--gc:var(--f${[4,1,2,3,5][g%5]})">${here?`<span class="bubble">${l.guide?"Read":"Start"}</span>`:""}<button class="${cls}" type="button" data-id="${esc(l.id)}" aria-label="${esc(l.title)}"><span>${face}</span>${plus?`<em class="plus">Plus</em>`:""}</button><div class="nlbl">${esc(l.title)}<small>${esc(l.sub||"")}</small>${stars}</div></div>`;
    });
    return `<div class="path">${html}</div>`;
  }
  function toast(t){
    let el = $("meloToast"); if(!el){ el = document.createElement("div"); el.id = "meloToast"; el.className = "toast"; document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(()=>el.classList.remove("on"), 2600);
  }
  const _render = renderHome;
  renderHome = function(){
    _render();
    $("groups").innerHTML = pathHtml();
    $("groups").querySelectorAll(".node").forEach(c=>c.addEventListener("click", ()=>openLesson(c.dataset.id)));
    $("nextBox").insertAdjacentHTML("beforebegin", "");
    const top = $("meloTop") || (()=>{ const d = document.createElement("div"); d.id = "meloTop"; $("nextBox").before(d); return d; })();
    top.innerHTML = streakBox() + plusBar();
    const pb = $("plusBtn"); if(pb) pb.addEventListener("click", ()=>post({type:"paywall", from:"home"}));
    const cur = $("groups").querySelector(".node.current");
    if(cur && !renderHome._scrolled){ renderHome._scrolled = true; requestAnimationFrame(()=>cur.scrollIntoView && cur.scrollIntoView({block:"center"})); }
  };

  const _open = openLesson;
  openLesson = function(id){
    const l = LESSONS.find(x=>x.id===id); if(!l) return;
    if(!reached(l)){ toast("Finish the lessons before this one to open it."); return; }
    if(needsPlus(l)){ post({type:"paywall", from:id}); return; }
    _open(id);
    if(!L || L.guide) return;
    if(L.song) $("lessonTitle").textContent = L.group + " · " + L.title;
    stage.classList.add("show-tip");
    const first = L.steps && L.steps.find(s=>s.notes && s.notes.length);
    const ms = first ? first.notes.map(n=>n.midi) : [60];
    requestAnimationFrame(()=>centreOn(ms));
  };
  const _finish = finish;
  finish = function(){
    const was = S && S.done;
    _finish();
    if(was || !S || !S.done) return;
    const before = streak(), t = dayKey(new Date());
    if(!days.includes(t)){ days.push(t); days = days.slice(-400); store.set("days", days); }
    const n = streak();
    if(n > before) $("rMsg").insertAdjacentHTML("beforebegin", `<p class="rstreak">${FLAME}<b>${n}-day streak!</b></p>`);
    if(!PRO && !store.get("pwShown", false)){ store.set("pwShown", true); setTimeout(()=>post({type:"paywall", from:"first-lesson"}), 1800); }
  };
  // guides count as done when read, so they also move the path on
  // account button (sign in with Apple or sign out) lives in the app around the page
  const ctr = document.querySelector(".controls");
  if(ctr && window.ReactNativeWebView){ ctr.insertAdjacentHTML("afterbegin", `<button class="chip" id="acctBtn" type="button">Account</button>`); $("acctBtn").addEventListener("click", ()=>post({type:"account"})); }
  window.meloSetPro = v => { PRO = !!v; if(!home.hidden) renderHome(); };
  const _press = press;
  press = function(m, vel){ stage.classList.remove("show-tip"); return _press(m, vel); };
  const tb = $("tipBtn"); if(tb) tb.addEventListener("click", ()=>stage.classList.toggle("show-tip"));

  // notes from a MIDI keyboard connected to the phone (for a later version)
  window.meloMidi = data => { try{ onMidi({data:Uint8Array.from(data)}); }catch(e){} };
  renderHome();
  post({type:"ready"});
})();
