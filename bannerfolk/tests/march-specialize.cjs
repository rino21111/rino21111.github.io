// Recreate actual choices from real Marches, then play a field in Chrome. The chooser,
// combat and report must agree, without changing a player's regular saves.
'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {march}=require('../lab/specialize-study');
const url=file=>pathToFileURL(path.resolve(__dirname,'..',file)).href;
function example(index,n){
  let last,row;
  const stop={};
  try{
    march(index,'plan','auto','specialize',e=>{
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
 await starter.goto(url('lab/pages/specialize.html'));
 await starter.waitForURL('**/*specialize=on');
 assert(await starter.evaluate(()=>!!FO.marchBuilds&&!!FO.buildCues&&FO.march.phase==='company'));
 console.log('stock off + launcher ok');await starter.close();
 for(const row of [example(71005,3),example(71005,6),example(71006,12)]){
  const p=await b.newPage({viewport:{width:1440,height:900}});
  await p.route(/^https?:/,r=>r.abort());p.setDefaultTimeout(7500);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.addInitScript(({s})=>{
    localStorage.setItem('bannerfolk.march.specialize.1',JSON.stringify({best:s.field-1,plan:s}));
    localStorage.setItem('bannerfolk.march.builds.1','test');
    localStorage.setItem('bannerfolk.march.discovery.1','{"best":113}');
    localStorage.setItem('bannerfolk.discovery.1',JSON.stringify(s.discovery));
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='frame'&&cb.toString().includes('FO.render(view)')?0:raf(cb);
  },row);
  await p.goto(url('index.html')+'?blank=1&march=1&specialize=on');
  assert.equal(await p.evaluate(()=>FO.march.phase),'choice');
  const i=row.hand.findIndex(o=>JSON.stringify(o)===JSON.stringify(row.pick));
  const pick=p.locator('.march-choice').nth(i);
  if(row.s.field===3){
    const texts=await p.locator('.march-choice').allTextContents();
    assert.match(texts[1],/Sweep with Axeman/);
    assert.match(texts[2],/Rescue · Needs healer/);
  }
  if(row.s.field===6)assert.match(await pick.textContent(),/Sweep \+ stun/);
  if(row.s.field===12)assert.match(await pick.textContent(),/Counter-shot \+ pin/);
  assert.equal(await p.locator('.march-choice').count(),row.hand.length);
  await pick.hover();
  for(const size of [[1440,900],[390,844],[884,1040]]){
    await p.setViewportSize({width:size[0],height:size[1]});
    const dims=await p.evaluate(()=>{FO.march.frame(.03);FO.render(FO.view);return Array.from(document.querySelectorAll('.march-choice')).map(b=>[b.clientHeight,b.scrollHeight,b.getBoundingClientRect().bottom,b.getBoundingClientRect().right])});
    assert(dims.every(([h,sh,y,x])=>sh<=h+1 && y<=size[1]+1 && x<=size[0]+1),JSON.stringify({size,dims}));
  }
  await pick.click();
  await p.evaluate(()=>{window.events={};FO.on('march-build',(u,v,t,k)=>events[k]=(events[k]||0)+1);});
  await p.locator('#marchFight').click();
  const outcome=await p.evaluate(()=>{FO.test.run(181);FO.march.frame(.04);return [events,FO.march.phase,localStorage.getItem('bannerfolk.march.discovery.1'),localStorage.getItem('bannerfolk.discovery.1'),FO.march.state.report]});
  assert.equal(outcome[1],'won');
  assert.equal(await p.evaluate(()=>localStorage.getItem('bannerfolk.march.builds.1')),'test');
  console.log('Field',row.s.field,outcome[4]);
  if(row.s.field===12)assert.match(outcome[4],/Counter-shot \+ pin ×2/);
  assert.deepEqual(outcome[0],row.moves);assert.equal(outcome[2],'{"best":113}');assert.deepEqual(JSON.parse(outcome[3]),row.s.discovery);
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
