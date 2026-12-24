// URL options: ?view=phone  ?bg=clear  ?art=cut  ?art=my-photo.jpg  ?time=morning|afternoon|night  ?t=42  ?state=playing
const q=new URLSearchParams(location.search),$=s=>document.querySelector(s),root=document.documentElement;
const TOTAL=130,art=q.get('art');
let t=Math.min(TOTAL,Math.max(0,+(q.get('t')??42)||0)),last;
if(q.get('view')==='phone')root.classList.add('phone-view');
if(q.get('bg')==='clear')root.classList.add('bg-clear');
if(art==='cut')root.classList.add('art-cut');
else if(art){$('#photo').src=art;$('#photo').hidden=false;$('#scene').style.display='none'}
const own=!art;
function setTime(v){
 document.querySelectorAll('[data-time]').forEach(b=>b.setAttribute('aria-selected',b.dataset.time===v));
 drawScene($('#scene'),v);
 $('header').style.color=own?sceneInk[v]:'';
}
document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>setTime(b.dataset.time));
setTime(['afternoon','night'].includes(q.get('time'))?q.get('time'):'morning');
// Spoken-phrase shape: swells separated by short breaths.
const N=68,bars=[...Array(N)].map((_,i)=>{
 const phrase=Math.abs(Math.sin(i*Math.PI/11.3)),d=.62+.38*Math.sin(i*2.390)*Math.cos(i*.9);
 return Math.max(10,Math.round(112*Math.pow(phrase,.7)*d))});
$('#wave').innerHTML=bars.map((h,i)=>`<rect x="${i*14+3}" y="${60-h/2}" width="7" height="${h}" rx="3.5"/>`).join('')+'<circle r="13" cy="60"/>';
const fmt=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`,rects=[...$('#wave').querySelectorAll('rect')],knob=$('#wave circle');
function paint(){const x=13+t/TOTAL*926;rects.forEach((r,i)=>r.classList.toggle('on',i*14+6<x));knob.setAttribute('cx',x);$('#now').textContent=fmt(t);$('#total').textContent=fmt(TOTAL)}
function tick(n){if(!$('#play').classList.contains('playing'))return;t+=(n-(last??n))/1000;last=n;if(t>=TOTAL){t=TOTAL;toggle(false)}paint();requestAnimationFrame(tick)}
function toggle(on){$('#play').classList.toggle('playing',on);$('#play').setAttribute('aria-label',on?'Pause':'Play');last=undefined;if(on){if(t>=TOTAL)t=0;requestAnimationFrame(tick)}}
$('#play').onclick=()=>toggle(!$('#play').classList.contains('playing'));
$('#back').onclick=()=>{t=Math.max(0,t-15);paint()};
$('#fwd').onclick=()=>{t=Math.min(TOTAL,t+15);paint()};
paint();if(q.get('state')==='playing')toggle(true);
