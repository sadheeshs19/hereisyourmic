const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome'});const pg=await b.newPage({viewport:{width:1320,height:2868}});
await pg.goto('file://'+process.cwd()+'/shots.html');await pg.waitForTimeout(1500);
const sl=await pg.$$('.slide');let i=1;for(const s of sl){await s.screenshot({path:`out/lexora-${i++}.png`});}
await b.close();})();
