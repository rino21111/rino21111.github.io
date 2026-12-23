// node tests/one-raise.cjs (needs Playwright). The one raise a fight on phone and
// desktop, and the worker that forecasts the next field. Served over http, because a
// page opened from disk may not start a worker.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{
  const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':type[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);
});
async function open(browser,phone,flags=''){
  const page=await browser.newPage({viewport:phone?{width:360,height:740}:{width:1280,height:800},hasTouch:phone,isMobile:phone});
  page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    let r=4*7919;Math.random=()=>{r=(r*1103515245+12345)%2147483648;return r/2147483648;};
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?march=1'+flags);
  return page;
}
// On to the next field, taking the first of everything, until it is time to fight.
async function ready(page){
  for(let i=0;i<80;i++){
    const phase=await page.evaluate(()=>{
      FO.march.frame(1/30);const q=FO.march.phase;
      if(q==='banner')mbRaise.click();else if(['company','choice','upgrade'].includes(q))window.dispatchEvent(new KeyboardEvent('keydown',{key:'1',bubbles:true}));
      else if(q==='passage')marchSkip.click();else if(q==='routed')marchRegroup.click();
      return q;
    });
    if(phase==='ready')return;
    await page.waitForTimeout(phase==='won'?60:5);
  }
  assert.fail('never ready');
}
const button=page=>page.evaluate(()=>{const r=mbCall.getBoundingClientRect(),h=marchHint.getBoundingClientRect();return {state:mbOrder.dataset.state,text:mbStatus.textContent,hint:marchHint.textContent,
  fits:r.x>=0&&r.right<=innerWidth&&mbStatus.scrollWidth<=mbStatus.clientWidth+1&&h.x>=0&&h.right<=innerWidth,uses:FO.world.units.find(u=>u.tag&&u.banner)?.banner.uses};});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch();
  try{
    for(const phone of [true,false]){
      const page=await open(browser,phone);
      // The rule is on the screen where the banner is chosen.
      for(let i=0;i<9&&await page.evaluate(()=>FO.march.phase)!=='banner';i++)await page.evaluate(()=>{FO.march.frame(1/30);if(FO.march.phase==='company')window.dispatchEvent(new KeyboardEvent('keydown',{key:'1',bubbles:true}));});
      assert.match(await page.locator('#mbTraits .mb-effect[aria-hidden=false]').innerText(),/Once a fight/);
      const low=await page.evaluate(()=>mbRaise.getBoundingClientRect().bottom<=innerHeight);assert.ok(low,'the button is on the screen');
      await ready(page);await page.evaluate(()=>marchFight.click());
      const world=()=>page.evaluate(()=>FO.march.frame(1/30));
      for(let i=0;i<4;i++)await world();
      let b=await button(page);
      assert.equal(b.state,'ready');assert.match(b.hint,/^One raise a fight/);assert.ok(b.fits,JSON.stringify(b));
      await page.evaluate(()=>{const u=FO.world.units.filter(u=>u.tag&&!u.banner);for(const t of u.slice(0,2))t.hp=t.maxHp*.4;for(let i=0;i<6;i++)FO.march.frame(1/60);});
      b=await button(page);
      const n=await page.evaluate(()=>FO.banners.hurt(FO.world.units.find(u=>u.banner)).length);
      assert.ok(n>=1);assert.equal(b.state,'save');assert.equal(b.text,n+' to save');assert.match(b.hint,new RegExp((phone?'^Tap the banner':'^Press Space')+' to save '+n));assert.ok(b.fits,JSON.stringify(b));
      if(phone)await page.locator('#mbCall').tap();else await page.keyboard.press('Space');
      await world();b=await button(page);
      assert.equal(b.uses,1);assert.equal(b.text,n+' saved');
      for(let i=0;i<150;i++)await world();
      if(await page.evaluate(()=>FO.march.phase)==='fight'){
        b=await button(page);
        if(b.state!=='won')assert.match(b.text,/Raised|Leader down/);
        await page.evaluate(()=>mbCall.click());assert.equal((await button(page)).uses,1,'one is all');
      }
      // Meanwhile the next field has been tried out, and the word is on the scout line.
      await page.waitForFunction(()=>FO.marchForecast.margins.length===3,null,{timeout:20000});
      await page.evaluate(()=>{for(const u of FO.world.units)if(u.team===0&&u.alive)FO.kill(u,null);for(let i=0;i<200&&FO.march.phase==='fight';i++)FO.march.frame(1/30);});
      const said=()=>page.evaluate(()=>{const e=document.querySelector('#marchIntel .march-forecast'),r=e?.getBoundingClientRect();return {phase:FO.march.phase,field:FO.march.state.field,forecast:FO.march.state.forecast,
        word:e?.textContent,fits:!!r&&r.width>0&&r.x>=0&&r.right<=innerWidth&&marchIntel.scrollWidth<=marchIntel.clientWidth+1,odds:document.querySelectorAll('#marchCards .medal em').length};});
      let word;
      for(let i=0;i<400;i++){word=await said();if(word.phase==='choice')break;await page.evaluate(()=>FO.march.phase==='passage'?marchSkip.click():FO.march.frame(1/30));await page.waitForTimeout(5);}
      assert.equal(word.phase,'choice');assert.equal(word.field,2);assert.equal(word.forecast.field,2);
      assert.match(word.word,/^(Likely win|Close fight|Dangerous field)$/);assert.ok(word.fits,JSON.stringify(word));assert.equal(word.odds,0,'said once, not on every card');
      await page.reload();await page.evaluate(()=>FO.march.frame(1/30));
      const again=await said();assert.equal(again.word,word.word,'the same word after a reload');assert.deepEqual(again.forecast,word.forecast);
      await ready(page);assert.equal((await said()).word,word.word);
      assert.deepEqual(page.errors,[]);
      console.log(phone?'phone':'desktop','passed, field 2:',word.word);
      await page.close();
    }
    // Without them, the game before.
    const old=await open(browser,false,'&oneRaise=off&forecast=off');
    await ready(old);await old.evaluate(()=>{marchFight.click();for(let i=0;i<4;i++)FO.march.frame(1/30);});
    assert.equal(await old.evaluate(()=>!!FO.marchForecast||FO.banners.single(FO.world.units.find(u=>u.banner))),false);
    assert.deepEqual(old.errors,[]);
    console.log('One raise passed');
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
