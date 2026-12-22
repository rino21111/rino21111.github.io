// Recreate actual choices from real Marches, then play a field in Chrome. The chooser,
// combat and report must agree, without changing a player's regular saves.
'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {march}=require('../lab/tradeoffs-study');
const url=file=>pathToFileURL(path.resolve(__dirname,'..',file)).href;
function example(index,n){
  let last,row;
  const stop={};
  try{
    march(index,'plan','auto','noExchange',e=>{
      if(e.n===n){
        const s={...last.s,discovery:e.s.discovery,field:n,regroup:e.s.regroup,draft:true,bannerUpgrade:e.s.bannerUpgrade};
        delete s.hand;delete s.retryPlan;
        row=JSON.parse(JSON.stringify({s,hand:e.hand,pick:e.pick,moves:e.moves}));
        throw stop;
      }
      last=e;
    });
  }catch(e){if(e!==stop)throw e;}
  assert(row?.pick);
  return row;
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const starter=await b.newPage();await starter.route(/^https?:/,r=>r.abort());
 const errors=[];starter.on('pageerror',e=>errors.push(e.message));
 await starter.goto(url('index.html')+'?march=1&blank=1&home=off&answers=off');
 assert(await starter.evaluate(()=>!FO.marchBuilds&&!FO.buildCues&&FO.march.phase==='company'));
 await starter.goto(url('lab/pages/tradeoffs.html'));
 await starter.waitForURL('**/*tradeoffs=on');
 assert(await starter.evaluate(()=>FO.marchTradeoffs?.exchange===false&&!!FO.marchBuilds&&!!FO.buildCues&&FO.march.phase==='company'));
 console.log('stock off + launcher ok');await starter.close();
 const cases=[[81001,2],[81000,7],[81004,9]];
 for(const [index,n] of cases){
  const row=example(index,n);
  const p=await b.newPage({viewport:{width:1440,height:900}});
  await p.route(/^https?:/,r=>r.abort());p.setDefaultTimeout(7500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(({s})=>{
    localStorage.setItem('bannerfolk.march.tradeoffs.1',JSON.stringify({best:s.field-1,plan:s}));
    localStorage.setItem('bannerfolk.march.builds.1','test');
    localStorage.setItem('bannerfolk.march.specialize.1','old');
    localStorage.setItem('bannerfolk.discovery.specialize.1','old');
    localStorage.setItem('bannerfolk.march.discovery.1','{"best":113}');
    localStorage.setItem('bannerfolk.discovery.1',JSON.stringify(s.discovery));
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='frame'&&cb.toString().includes('FO.render(view)')?0:raf(cb);
  },row);
  await p.goto(url('index.html')+'?blank=1&march=1&tradeoffs=on');
  assert.equal(await p.evaluate(()=>FO.march.phase),'choice');
  const i=row.hand.findIndex(o=>JSON.stringify(o)===JSON.stringify(row.pick));
  const pick=p.locator('.march-choice').nth(i);
  const labels=await p.locator('.march-choice').allTextContents();
  const values=await p.locator('.march-gain').allTextContents();
  assert(values.every(v=>/^\d+ HP/.test(v)),values);
  assert.equal(await p.evaluate(()=>!!FO.marchTradeoffs),true);
  if(n===2)assert(labels.some(t=>t.includes('Offense'))&&labels.some(t=>t.includes('Defense')));
  if(n===7)assert.match(await pick.textContent(),/Pursuit \+ heal/);
  if(n===9)assert.match(await pick.textContent(),/Counter-shot \+ pin/);
  assert.equal(await p.locator('.march-choice').count(),row.hand.length);
  await p.reload();
  assert.equal(await p.evaluate(()=>FO.march.phase),'choice');
  assert.deepEqual(await p.locator('.march-choice').allTextContents(),labels);
  await pick.hover();
  for(const size of [[1440,900],[390,844],[884,1040],[1280,720],[375,667],[844,390],[667,375]]){
    await p.setViewportSize({width:size[0],height:size[1]});
    const dims=await p.evaluate(()=>{FO.march.frame(.03);FO.render(FO.view);return Array.from(document.querySelectorAll('.march-choice')).map(b=>[b.clientHeight,b.scrollHeight,b.getBoundingClientRect().bottom,b.getBoundingClientRect().right])});
    const clear=await p.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const rect=q=>document.querySelector(q).getBoundingClientRect();
      const boss=rect('#marchBoss'),guide=rect('#marchGuide');
      return boss.right<=guide.left||boss.top>=guide.bottom;
    });
    assert(clear,'boss clipping guide at '+size);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+index+'-'+n+'-'+size[0]+'.png'});
    assert(dims.every(([h,sh,y,x])=>sh<=h+1 && y<=size[1]+1 && x<=size[0]+1),JSON.stringify({size,dims}));
  }
  await p.setViewportSize({width:390,height:844});
  await p.locator('.march-details').click();
  assert.equal(await p.locator('.march-exchange').count(),0);
  assert.doesNotMatch(await pick.innerText(),/35%|30%/);
  await p.locator('.march-details').click();
  await p.setViewportSize({width:1440,height:900});
  await p.locator('.march-details').click();
  await pick.hover();
  assert.doesNotMatch(await p.locator('#marchNext').innerText(),/35%|30%/);
  await pick.click();
  await p.evaluate(()=>{window.events={};FO.on('march-build',(u,v,t,k)=>events[k]=(events[k]||0)+1);});
  await p.locator('#marchFight').click();
  const outcome=await p.evaluate(()=>{FO.test.run(181);FO.march.frame(.04);return [events,FO.march.phase,localStorage.getItem('bannerfolk.march.discovery.1'),localStorage.getItem('bannerfolk.discovery.1'),FO.march.state.report]});
  assert.equal(outcome[1],'won');
  assert.equal(await p.evaluate(()=>localStorage.getItem('bannerfolk.march.builds.1')),'test');
  console.log('Field',row.s.field,outcome[4]);
  assert.equal(await p.evaluate(()=>localStorage.getItem('bannerfolk.march.specialize.1')),'old');
  assert.equal(await p.evaluate(()=>localStorage.getItem('bannerfolk.discovery.specialize.1')),'old');
  assert.deepEqual(outcome[0],row.moves);assert.equal(outcome[2],'{"best":113}');assert.deepEqual(JSON.parse(outcome[3]),row.s.discovery);
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
