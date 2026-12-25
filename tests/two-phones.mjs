// Two people use every feature through the real screens, in two browsers, on the local Firebase emulator.
// 1) Export the web version as in store/tools/capture.mjs, step 1.
// 2) npx firebase-tools@15 emulators:exec --only firestore,auth --project demo-twopad-rules "node --experimental-strip-types tests/two-phones.mjs <web>"
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { env } from './backend.mjs';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
const { chromium } = createRequire(import.meta.url)('playwright');
const e = await env('demo-twopad-rules');
const admin=async(f)=>{let r;await e.withSecurityRulesDisabled(async x=>{r=await f(x.firestore())});return r};
const all=(...p)=>admin(async db=>(await getDocs(collection(db,...p))).docs.map(d=>({id:d.id,...d.data()})));
const root=process.argv[2]; const pushes=[];
http.createServer(async(q,r)=>{r.writeHead(200,{'access-control-allow-origin':'*','access-control-allow-headers':'*'});let b='';for await(const c of q)b+=c;if(q.method==='POST')pushes.push(JSON.parse(b));r.end('{}')}).listen(8126);
let patched=0;
http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=root+'/index.html';r.setHeader('content-type',{'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf'}[path.extname(f)]??'application/octet-stream');
 if(f.endsWith('.js')){const s=fs.readFileSync(f,'utf8').replace(/static alert\(\)\{\}/g,()=>{patched++;return 'static alert(...a){window.__ask(...a)}'});return r.end(s)} fs.createReadStream(f).pipe(r)}).listen(8125);
const log=console.log;console.log=(...x)=>{if(String(x[0]).startsWith('FAIL'))process.exitCode=1;log(...x)};
const b=await chromium.launch({args:['--no-proxy-server']}); const U='http://127.0.0.1:8125'; const errs=new Set(); const asked=[];
const phone=async()=>{const c=await b.newContext({viewport:{width:393,height:852}});await c.exposeFunction('__log',t=>asked.push(t));
 // the browser has no iOS alert, so the confirming button is pressed as soon as one opens
 await c.addInitScript(()=>{window.__ask=(t,m,btns)=>{window.__log(t);const y=btns.find(x=>x.style!=='cancel');setTimeout(()=>y.onPress(),50)}});
 const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',x=>errs.add(x.message));return p};
const A=await phone(),B=await phone(); let who=A,last='';
const btn=(p,n)=>p.getByRole('button',{name:n,exact:typeof n==='string'}).filter({visible:true}).last();
const tap=async(p,n)=>{who=p;last=String(n);await btn(p,n).click()};
const fill=async(p,l,v)=>{who=p;last=l;await p.getByLabel(l).filter({visible:true}).last().fill(v)};
const see=async(p,t,w)=>{who=p;last=String(t);await p.getByText(t).filter({visible:true}).last().waitFor();if(w)console.log('ok  ',w)};
const go=(p,u)=>{who=p;last=u;return p.goto(U+u)};
const welcome=async(p,n)=>{await go(p,'');await tap(p,'Next');await tap(p,'Next');await fill(p,'Your name',n);await p.getByRole('checkbox').click();await tap(p,'Next')};
const draw=async(p)=>{const x=await p.getByLabel('Drawing area').boundingBox();await p.mouse.move(x.x+60,x.y+60);await p.mouse.down();await p.mouse.move(x.x+160,x.y+120,{steps:6});await p.mouse.move(x.x+90,x.y+200,{steps:6});await p.mouse.up()};
const code=async()=>(await all('pads')).find(x=>x.code)?.code;
const join=async(p,c)=>{await fill(p,'Invite code',c);await tap(p,'Join their pad')};
try{
 await welcome(A,'Ana');await tap(A,'Start our pad');await A.waitForTimeout(1200);await welcome(B,'Bo');await join(B,await code());await B.waitForTimeout(1200);
 const pad=(await all('pads'))[0];const [ida,idb]=pad.members;
 await admin(db=>updateDoc(doc(db,'pads',pad.id),{[`push.${ida}`]:'ExponentPushToken[ana]',[`push.${idb}`]:'ExponentPushToken[bo]'}));
 await go(A,'/main');await go(B,'/main');await see(A,'Ana & Bo');await see(B,'Bo & Ana','paired');
 await tap(A,'List');await fill(A,'New list item','Oat milk');await tap(A,'Add to the pad');await see(B,'Oat milk','list item arrives');
 await B.getByRole('checkbox').first().click();await A.waitForFunction(()=>[...document.querySelectorAll('*')].some(n=>n.textContent==='Oat milk'&&getComputedStyle(n).textDecorationLine==='line-through'));console.log('ok   a tick arrives on the other phone');
 await tap(A,'Doodle');await draw(A);await tap(A,'Put it on the pad');await B.locator('svg path[stroke]').first().waitFor();console.log('ok   doodle drawn and sent');
 await tap(B,'Turn to a new page');await see(A,/A clean page/,'page turned for both');await tap(A,'Earlier pages');await see(A,'Oat milk','the old page is in the history');
 // This or That
 await go(A,'/main?tab=play');await tap(A,/^This or That/);for(let i=1;i<=5;i++){await see(A,`${i} of 5`);await A.locator('[role=button]').filter({visible:true}).nth(-2).click()}await see(A,/Yours is in/,'A made 5 picks');
 await go(B,'/main?tab=play');await see(B,/picked. Your turn/);await tap(B,/picked. Your turn/);for(let i=1;i<=5;i++){await see(B,`${i} of 5`);await B.locator('[role=button]').filter({visible:true}).last().click()}await see(B,/You matched on 0 of 5/);await see(A,/You matched on 0 of 5/,'both see how alike they chose, with no reload');
 // Tic-tac-toe to the end
 await go(A,'/main?tab=play');await tap(A,/^Tic-tac-toe/);await A.waitForTimeout(500);await go(B,'/main?tab=play');await see(B,/Tic-tac-toe/);
 const sq=async(p,r,c)=>{who=p;last=`square ${r}${c}`;const x=p.getByLabel(`Row ${r}, column ${c}, empty`);await x.waitFor();await p.waitForFunction(l=>{const n=[...document.querySelectorAll('[aria-label]')].find(z=>z.getAttribute('aria-label')===l);return n&&n.getAttribute('aria-disabled')!=='true'},`Row ${r}, column ${c}, empty`);await x.click()};
 await sq(A,1,1);await tap(B,/^Tic-tac-toe.*turn/i);await sq(B,2,1);await sq(A,1,2);await sq(B,2,2);await sq(A,1,3);await see(A,/won/i);await see(B,/won/i,'tic-tac-toe played to a win, live on both');console.log('    A:',(await A.getByText(/won/i).filter({visible:true}).last().innerText()),'| B:',(await B.getByText(/won/i).filter({visible:true}).last().innerText()));
 // Word chain
 await go(A,'/new-chain');await fill(A,'First word','tulip');await tap(A,'Start the chain');await go(B,'/main?tab=play');await tap(B,/^Word chain.*turn/i);await fill(B,'A word starting with p','rose');await tap(B,'Add my word');await see(B,/start with the last letter/,'a wrong word is explained');await fill(B,'A word starting with p','pepper');await tap(B,'Add my word');await fill(A,'A word starting with r','rabbit');await tap(A,'Add my word');await tap(B,'End the chain here');await B.waitForTimeout(600);console.log('ok   word chain played and ended:',(await A.locator('body').innerText()).match(/.*chain.*(over|ended|words).*|.*\d+ words.*/i)?.[0]??'(see state)');
 // Drawing
 await go(A,'/new-drawing');await draw(A);await tap(A,'Send it to be guessed');await A.waitForTimeout(600);const g=JSON.parse((await all('pads'))[0].body).games.find(x=>x.kind==='drawing');
 await go(B,'/main?tab=play');await tap(B,/^Guess my drawing.*turn/i);await fill(B,'Your guess','wrong thing');await tap(B,'Guess (5 left)');await see(A,/wrong thing/,'a wrong guess shows on the other phone');await fill(B,'Your guess',g.secret);await tap(B,'Guess (4 left)');await B.waitForTimeout(700);console.log('ok   guessed:',(await B.locator('body').innerText()).split('\n').find(x=>/guess|got it/i.test(x)&&!/my drawing/i.test(x)));
 // Quiz
 await go(A,'/main?tab=play');await tap(A,/^Love quiz/);for(let i=1;i<=5;i++){await see(A,`${i} of 5`);await A.locator('[role=button]').filter({visible:true}).nth(-2).click();await tap(A,i===5?'See my score':'Next')}await see(A,/\d of 5 right/);await go(B,'/main?tab=play');await see(B,/Love quiz/,'love quiz finished and shared');
 // edit removal, note detail, report
 await go(A,'/main');await fill(A,'New note','Something unkind');await tap(A,'Add to the pad');await go(B,'/main');await B.getByText('Something unkind').click();await tap(B,'Report this');await B.getByText('Bullying or threats').click();await tap(B,'Send the report');await see(B,'Thank you for telling us');const rep=await all('reports');console.log(rep.length===1&&JSON.parse(rep[0].content).text==='Something unkind'?'ok   report stored with the note':'FAIL report');
 await go(A,'/main');await A.getByText('Something unkind').click();await tap(A,'Remove from the pad');await A.waitForTimeout(700);console.log(JSON.parse((await all('pads'))[0].body).blocks.length===0?'ok   a note is removed':'FAIL remove');
 console.log('ok   alerts sent:',pushes.length);for(const x of pushes)console.log('    ',x.to,'|',x.body,'|',x.data.url.replace(/[0-9a-f-]{36}/,'id'));
 if(/oat milk|unkind|pepper/i.test(JSON.stringify(pushes)))console.log('FAIL alert leaks');
 // unpair, new pad, block, delete
 await go(B,'/main');await go(A,'/settings');await tap(A,/^Unpair and erase/);await see(B,/pad has been closed/,'unpair closes the pad on both phones');await A.waitForTimeout(500);console.log((await all('pads')).length===0&&(await all('widgets')).length===0?'ok   nothing of the pad is left':'FAIL left');
 const fresh=async(p,q)=>{await go(p,'/pads');await tap(p,'Start our pad');await p.waitForTimeout(1200);const c=await code();await go(q,'/pads');await join(q,c);await q.waitForTimeout(1200);return c};
 await fresh(A,B);await go(A,'/main');await see(A,'Ana & Bo');await go(B,'/main');await see(B,'Bo & Ana','the same two pair again');
 await go(A,'/settings');await tap(A,/^Block Bo/);await see(B,/pad has been closed/,'block closes the pad on both phones');
 await fresh(A,B);await see(B,/doesn't open a pad/,'the blocked person cannot join again');
 await go(A,'/settings');await tap(A,/^Delete my account/);await see(A,/^Next$/,'delete account returns to the welcome');await A.waitForTimeout(800);
 const users=(await (await fetch('http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/projects/demo-twopad-rules/accounts:query',{method:'POST',headers:{authorization:'Bearer owner','content-type':'application/json'},body:'{}'})).json()).userInfo??[];
 console.log(users.some(u=>u.localId===ida)||(await all('people')).some(x=>x.id===ida)||(await all('pads')).length?'FAIL something of A is left':'ok   account, profile and pads are gone; the report stays: '+(await all('reports')).length);
 await welcome(A,'Ana again');await tap(A,'Start our pad');await A.waitForTimeout(1200);console.log((await all('pads')).length===1?'ok   and a new start works':'FAIL restart');
 console.log('    confirmations shown:',asked.join(' / '));
}catch(x){process.exitCode=1;console.log('FAIL at',last,x.message.slice(0,250)); console.log((await who.locator('body').innerText()).slice(0,700))}
console.log('patched',patched,[...errs].join('\n')||'no page errors'); process.exit();
