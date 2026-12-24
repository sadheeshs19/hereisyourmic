const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const S=process.argv[2],root=S+'/webout';fs.mkdirSync(S+'/raw',{recursive:true});
const mt={'.html':'text/html','.js':'text/javascript','.ttf':'font/ttf','.css':'text/css'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory())p=root+'/index.html';r.setHeader('content-type',mt[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(r)}).listen(8099);
const now=new Date('2027-01-19T10:40:00'),D=864e5,sod=new Date('2027-01-19T00:00:00').getTime();
const soc={};[3,3,2,3,1,0,3,3,0].forEach((n,i)=>soc['people-'+i]=n);
const t=(h,m)=>sod+h*36e5+m*6e4;
const data={profile:{name:'Biscuit',birth:sod-73*D,home:sod-11*D,size:'medium',wakeMin:420,bedMin:1350},
logs:[['pee',9,45],['meal',7,15],['poo',7,30],['pee',7,2],['nap',9,50],['pee',8,20],['accident',8,55]].map(([kind,h,m],i)=>({id:'l'+i,kind,t:t(h,m)})).sort((a,b)=>b.t-a.t),
done:{},social:soc,health:{vetcheck:t(9,0)-9*D,chip:t(9,0)-9*D},settings:{pottyReminders:true,healthReminders:true}};
for(let i=0;i<8;i++){data.done['week:0:'+i]=true;data.done['week:1:'+i]=true;} [0,1,2].forEach(i=>data.done['week:2:'+i]=true);
['wake','meal0','meal0-potty','train0','nap0'].forEach(i=>data.done['routine:2027-01-19:'+i]=true);
(async()=>{const b=await chromium.launch();
const run=async(name,{pro=true,path:pp='/main',act,ls={},d=data}={})=>{const c=await b.newContext({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true});
await c.clock.install({time:now});
await c.addInitScript(([d,pro,ls])=>{if(!sessionStorage.x){sessionStorage.x=1;if(d)localStorage.setItem('wagling.data.v1',JSON.stringify(d));if(pro)localStorage.setItem('mockPro','1');for(const k in ls)localStorage.setItem(k,ls[k])}},[d,pro,ls]);
const p=await c.newPage();p.on('pageerror',e=>console.log(name,'ERR',e.message.slice(0,150)));await p.goto('http://localhost:8099'+pp);await p.waitForTimeout(1800);
try{if(act)await act(p);await p.waitForTimeout(500);}catch(e){console.log(name,e.message.slice(0,300))}
await p.screenshot({path:`${S}/raw/${name}.png`});await c.close();console.log(name)};
const tab=n=>p=>p.getByText(n,{exact:true}).last().click();
await Promise.all([run('today'),run('plan',{act:async p=>{await tab('Plan')(p);}}),run('health',{act:tab('Health')}),run('social',{act:tab('Socialise')}),
run('routine',{act:async p=>{const x=p.getByText(/whole day|all day|full day|Show/i).first();if(await x.count())await x.click();await p.waitForTimeout(300);await p.getByText(/Today.s routine/i).first().evaluate(e=>{e.scrollIntoView({block:'start'});let n=e;while(n&&!(n.scrollTop>0))n=n.parentElement;if(n)n.scrollTop-=90})}}),
...['Yearly','Monthly','Weekly'].map(n=>run('paywall-'+n.toLowerCase(),{pro:false,path:'/paywall',act:p=>p.getByText(n,{exact:true}).click()}))]);
await Promise.all([run('pw-fail',{pro:false,path:'/paywall',ls:{mockFail:'1'}}),run('pw-used',{pro:false,path:'/paywall',ls:{mockUsed:'1'}}),run('settings',{pro:false,path:'/settings'}),run('onboard',{pro:false,path:'/',d:null})]);
await b.close();srv.close()})();
