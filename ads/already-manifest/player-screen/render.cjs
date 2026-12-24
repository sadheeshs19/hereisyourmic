// node render.cjs  -> renders/*.png, all exactly 1080x1920 (needs Playwright)
const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url');
const shots={
 'player-morning':'','player-afternoon':'time=afternoon','player-night':'time=night',
 'player-artwork-cutout':'art=cut',
 'phone-pink-bg':'view=phone','phone-transparent':'view=phone&bg=clear','phone-transparent-artwork-cutout':'view=phone&bg=clear&art=cut'};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
 for(const [n,s] of Object.entries(shots)){
  await p.goto(pathToFileURL(path.join(__dirname,'index.html'))+'?'+s);
  await p.evaluate(()=>document.fonts.ready);
  const bad=await p.evaluate(()=>[...document.fonts].filter(f=>f.status!=='loaded').length+(document.querySelector('h1').scrollWidth>952?100:0));
  if(bad)throw Error(n+': font missing or text overflow '+bad);
  await p.screenshot({path:path.join(__dirname,'renders',n+'.png'),omitBackground:true});
  console.log(n)}
 await b.close()})();
