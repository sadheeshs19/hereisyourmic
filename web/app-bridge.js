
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
  const _open = openLesson;
  openLesson = function(id){
    _open(id);
    if(!L || L.guide) return;
    stage.classList.add("show-tip");
    const first = L.steps && L.steps.find(s=>s.notes && s.notes.length);
    const ms = first ? first.notes.map(n=>n.midi) : [60];
    requestAnimationFrame(()=>centreOn(ms));
  };
  const _press = press;
  press = function(m, vel){ stage.classList.remove("show-tip"); return _press(m, vel); };
  const tb = $("tipBtn"); if(tb) tb.addEventListener("click", ()=>stage.classList.toggle("show-tip"));

  // notes from a MIDI keyboard connected to the phone (for a later version)
  window.meloMidi = data => { try{ onMidi({data:Uint8Array.from(data)}); }catch(e){} };
  post({type:"ready"});
})();
